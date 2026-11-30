/**
 * 사례 회원사 6곳 콘텐츠 댓글 수집 → slamworld.content_comments 저장 → AI 분류.
 *   npx tsx scripts/collect-comments.ts            # 수집 + 분류
 *   npx tsx scripts/collect-comments.ts --dry      # 대상·예상 비용만 출력
 * 필요 env: APIFY_API_TOKEN, ANTHROPIC_API_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * 작성자 아이디·프로필은 저장하지 않는다. 비용 상한 $20 넘으면 중단.
 */
import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

for (const f of ['.env', '.env.local']) {
  try {
    process.loadEnvFile(f)
  } catch {}
}

const COMPANIES = ['RXme', '토코보', '옵티팜', 'PYDERIN', '닥터 리엔장', '텔로엑트']
const ACTORS = {
  instagram: { id: 'apify~instagram-comment-scraper', price: 0.0026 },
  tiktok: { id: 'clockworks~tiktok-comments-scraper', price: 0.00125 },
  xiaohongshu: { id: 'zen-studio~rednote-comments-scraper', price: 0.006 },
} as const
type Platform = keyof typeof ACTORS
const BUDGET_USD = 20
const DRY = process.argv.includes('--dry')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
const pub = createClient(url, key)
const sw = createClient(url, key, { db: { schema: 'slamworld' } })

type Post = { url: string; company: string; platform: Platform; comments: number }

async function targets(): Promise<Post[]> {
  const { data, error } = await pub
    .from('ai_contents')
    .select('url, company, platform, comments, published_at')
    .eq('content_status', '발행완료')
    .in('company', COMPANIES)
    .gt('comments', 0)
  if (error) throw error
  const seen = new Map<string, Post>()
  for (const r of data ?? []) {
    if (!r.url || !(r.platform in ACTORS)) continue
    if (r.company !== 'PYDERIN' && (!r.published_at || r.published_at < '2026-05-31T15:00:00Z')) continue
    // 한 콘텐츠에 여러 회원사가 나오면 링크 1번만 수집, 회원사는 「, 」로 묶어 저장
    const prev = seen.get(r.url)
    if (prev) {
      if (!prev.company.split(', ').includes(r.company)) prev.company += `, ${r.company}`
      prev.comments = Math.max(prev.comments, r.comments ?? 0)
    } else seen.set(r.url, { url: r.url, company: r.company, platform: r.platform as Platform, comments: r.comments ?? 0 })
  }
  return [...seen.values()]
}

async function runActor(actor: string, input: unknown): Promise<Record<string, unknown>[]> {
  const token = process.env.APIFY_API_TOKEN
  if (!token) throw new Error('APIFY_API_TOKEN 없음 — Slamworld .env.local 에 넣어 주세요')
  const res = await fetch(`https://api.apify.com/v2/acts/${actor}/run-sync-get-dataset-items?token=${token}&timeout=600`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error(`${actor} ${res.status} ${(await res.text()).slice(0, 200)}`)
  return (await res.json()) as Record<string, unknown>[]
}

const s = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v))
const n = (v: unknown) => (typeof v === 'number' ? v : Number(v) || null)
const hash = (x: string) => createHash('sha1').update(x).digest('hex').slice(0, 20)

/** actor 결과 → {postUrl, body, at, likes, reply, key} (작성자 정보는 버림) */
function normalize(p: Platform, it: Record<string, unknown>) {
  const body = s(it.text ?? it.content ?? it.comment ?? it.commentText).trim()
  const postUrl = s(it.postUrl ?? it.inputUrl ?? it.videoWebUrl ?? it.noteUrl ?? it.url)
  const at = s(it.timestamp ?? it.createTime ?? it.createTimeISO ?? it.create_time ?? it.time) || null
  const id = s(it.id ?? it.cid ?? it.commentId ?? it.comment_id) || hash(postUrl + body + at)
  return {
    postUrl,
    body,
    at: at && /^\d+$/.test(at) ? new Date(Number(at) * (at.length > 10 ? 1 : 1000)).toISOString() : at,
    likes: n(it.likesCount ?? it.diggCount ?? it.likeCount ?? it.like_count),
    reply: Boolean(it.parentId ?? it.repliesToCid ?? it.parent_comment_id ?? it.isReply),
    key: `${p}:${id}`,
  }
}

function inputFor(p: Platform, urls: string[]) {
  if (p === 'instagram') return { directUrls: urls, resultsLimit: 500, includeNestedComments: true }
  if (p === 'tiktok') return { postURLs: urls, commentsPerPost: 500, maxRepliesPerComment: 50 }
  return { noteUrls: urls, urls, maxComments: 500, includeReplies: true }
}

async function collect(posts: Post[]) {
  let spent = 0
  for (const p of Object.keys(ACTORS) as Platform[]) {
    const list = posts.filter(x => x.platform === p)
    for (let i = 0; i < list.length; i += 20) {
      const batch = list.slice(i, i + 20)
      const est = batch.reduce((a, x) => a + x.comments * 1.5, 0) * ACTORS[p].price + 0.05
      if (spent + est > BUDGET_USD) throw new Error(`예산 초과 예상 — 지금까지 $${spent.toFixed(2)}, 중단`)
      const items = await runActor(ACTORS[p].id, inputFor(p, batch.map(x => x.url)))
      const rows = items
        .map(it => normalize(p, it))
        .filter(r => r.body)
        .flatMap(r => {
          const post = batch.find(x => r.postUrl && (r.postUrl.includes(x.url) || x.url.includes(r.postUrl))) ?? (batch.length === 1 ? batch[0] : null)
          return post ? [{ post_url: post.url, company: post.company, platform: p, comment_key: r.key, body: r.body, commented_at: r.at, likes: r.likes, is_reply: r.reply }] : []
        })
      spent += items.length * ACTORS[p].price + 0.05
      if (rows.length) {
        const { error } = await sw.from('content_comments').upsert(rows, { onConflict: 'platform,comment_key' })
        if (error) throw error
      }
      console.log(`${p} ${i + batch.length}/${list.length} · 댓글 ${items.length} · 누적 약 $${spent.toFixed(2)}`)
    }
  }
  return spent
}

const CATS = ['구매처문의', '구매인증', '효과반응', '질문', '기타'] as const

async function classify() {
  const k = process.env.ANTHROPIC_API_KEY
  if (!k) throw new Error('ANTHROPIC_API_KEY 없음')
  for (;;) {
    const { data, error } = await sw.from('content_comments').select('id, body').is('category', null).limit(80)
    if (error) throw error
    if (!data?.length) break
    const prompt = `화장품 인플루언서 콘텐츠 댓글을 분류하라. 범주: 구매처문의(어디서 사는지·매장/약국 위치), 구매인증(샀다·써봤다), 효과반응(효과·사용감 관심/감탄), 질문(가격·성분 등), 기타. 한국어·중국어·영어 섞임.\nJSON 배열만 출력: [{"id":숫자,"c":"범주"}]\n\n${data.map(d => `${d.id}\t${d.body.replace(/\s+/g, ' ').slice(0, 200)}`).join('\n')}`
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': k, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 4000, messages: [{ role: 'user', content: prompt }] }),
    })
    if (!res.ok) throw new Error(`분류 실패 ${res.status} ${(await res.text()).slice(0, 200)}`)
    const j = (await res.json()) as { content?: { type: string; text?: string }[] }
    const text = j.content?.find(b => b.type === 'text')?.text
    if (!text) throw new Error('분류 응답 없음: ' + JSON.stringify(j).slice(0, 300))
    const arr = JSON.parse(text.match(/\[[\s\S]*\]/)?.[0] ?? '[]') as { id: number; c: string }[]
    for (const r of arr) {
      const c = (CATS as readonly string[]).includes(r.c) ? r.c : '기타'
      await sw.from('content_comments').update({ category: c }).eq('id', r.id)
    }
    // 응답에서 빠진 행은 기타로 — 무한 반복 방지
    const done = new Set(arr.map(r => r.id))
    for (const d of data) if (!done.has(d.id)) await sw.from('content_comments').update({ category: '기타' }).eq('id', d.id)
    console.log(`분류 ${data.length}건`)
  }
}

async function main() {
  const posts = await targets()
  const est = (Object.keys(ACTORS) as Platform[]).map(p => {
    const l = posts.filter(x => x.platform === p)
    const c = l.reduce((a, x) => a + x.comments, 0)
    return { p, posts: l.length, comments: c, usd: c * 1.5 * ACTORS[p].price }
  })
  console.table(est)
  console.log(`예상 상한 $${est.reduce((a, x) => a + x.usd, 0).toFixed(2)} (답글 1.5배 포함)`)
  if (DRY) return
  if (process.argv.includes('--classify-only')) {
    await classify()
    return
  }
  const spent = await collect(posts)
  await classify()
  const { data } = await sw.from('content_comments').select('company, category')
  const sum: Record<string, Record<string, number>> = {}
  for (const r of data ?? [])
    for (const co of String(r.company).split(', ')) {
      const cat = r.category ?? '미분류'
      sum[co] ??= {}
      sum[co][cat] = (sum[co][cat] ?? 0) + 1
    }
  console.table(sum)
  console.log(`수집 비용 약 $${spent.toFixed(2)}`)
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
