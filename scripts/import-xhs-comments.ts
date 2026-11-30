/**
 * 샤오홍슈 댓글: 저장된 링크가 단축 링크(xhslink)라 Apify 결과(url_to_note·note_id)와 맞지 않던 문제 해결용.
 *  1) 대상 링크 → note_id 로 풀기(단축 링크는 리다이렉트 따라감)
 *  2) 이미 끝난 Apify run 데이터셋을 다시 받아 note_id 로 매칭·저장 (재과금 없음)
 *  3) 아직 없는 note 만 새로 수집
 *   npx tsx scripts/import-xhs-comments.ts
 */
import { createClient } from '@supabase/supabase-js'

for (const f of ['.env', '.env.local']) {
  try {
    process.loadEnvFile(f)
  } catch {}
}
const COMPANIES = ['RXme', '토코보', '옵티팜', 'PYDERIN', '닥터 리엔장', '텔로엑트']
const ACTOR = 'zen-studio~rednote-comments-scraper'
const PRICE = 0.006
const BUDGET_USD = 12
const token = process.env.APIFY_API_TOKEN
if (!token) throw new Error('APIFY_API_TOKEN 없음')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
const pub = createClient(url, key)
const sw = createClient(url, key, { db: { schema: 'slamworld' } })

const NOTE = /([0-9a-f]{24})/

async function noteId(u: string): Promise<string | null> {
  const m = u.match(/(?:item|explore)\/([0-9a-f]{24})/)
  if (m) return m[1]
  try {
    const r = await fetch(u.replace(/^http:/, 'https:'), { redirect: 'manual', signal: AbortSignal.timeout(15_000) })
    return r.headers.get('location')?.match(NOTE)?.[1] ?? null
  } catch {
    return null
  }
}

type Item = Record<string, unknown>
type Post = { url: string; company: string; comments: number }
const s = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v))

function rowsFrom(items: Item[], byNote: Map<string, Post>) {
  const out: Record<string, unknown>[] = []
  const push = (it: Item, reply: boolean) => {
    const nid = s(it.note_id) || s(it.url_to_note).match(NOTE)?.[1] || ''
    const post = byNote.get(nid)
    const body = s(it.content).trim()
    if (!post || !body) return
    const t = Number(it.time)
    out.push({
      post_url: post.url,
      company: post.company,
      platform: 'xiaohongshu',
      comment_key: `xiaohongshu:${s(it.id)}`,
      body,
      commented_at: t ? new Date(t * (t > 1e12 ? 1 : 1000)).toISOString() : null,
      likes: Number(it.like_count) || 0,
      is_reply: reply,
    })
  }
  for (const it of items) {
    push(it, false)
    const subs = [...((it.sub_comments as Item[]) ?? []), ...((it.replies as Item[]) ?? [])]
    for (const sub of subs) if (sub && typeof sub === 'object') push({ ...sub, note_id: it.note_id }, true)
  }
  return out
}

async function save(all: Record<string, unknown>[]) {
  // 같은 댓글이 여러 run·답글 목록에 겹쳐 나오면 한 번만
  const rows = [...new Map(all.map(r => [String(r.comment_key), r])).values()]
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await sw.from('content_comments').upsert(rows.slice(i, i + 500), { onConflict: 'platform,comment_key' })
    if (error) throw error
  }
}

async function main() {
  const { data, error } = await pub
    .from('ai_contents')
    .select('url, company, platform, comments, published_at')
    .eq('content_status', '발행완료')
    .eq('platform', 'xiaohongshu')
    .in('company', COMPANIES)
    .gt('comments', 0)
  if (error) throw error
  const posts = new Map<string, Post>()
  for (const r of data ?? []) {
    if (!r.url) continue
    if (r.company !== 'PYDERIN' && (!r.published_at || r.published_at < '2026-05-31T15:00:00Z')) continue
    const p = posts.get(r.url)
    if (p) {
      if (!p.company.split(', ').includes(r.company)) p.company += `, ${r.company}`
    } else posts.set(r.url, { url: r.url, company: r.company, comments: r.comments ?? 0 })
  }
  const byNote = new Map<string, Post>()
  let unresolved = 0
  for (const p of posts.values()) {
    const id = await noteId(p.url)
    if (id) byNote.set(id, p)
    else unresolved++
  }
  console.log(`대상 ${posts.size}건 · note_id 확인 ${byNote.size} · 실패 ${unresolved}`)

  // 2) 오늘 끝난 run 데이터셋 재사용
  const runsRes = await fetch(`https://api.apify.com/v2/acts/${ACTOR}/runs?token=${token}&desc=1&limit=50`)
  const runs = (await runsRes.json()) as { data: { items: { status: string; startedAt: string; defaultDatasetId: string }[] } }
  const done = runs.data.items.filter(r => r.status === 'SUCCEEDED' && r.startedAt >= '2026-11-30')
  const covered = new Set<string>()
  let imported = 0
  for (const r of done) {
    const items = (await (await fetch(`https://api.apify.com/v2/datasets/${r.defaultDatasetId}/items?token=${token}&clean=1`)).json()) as Item[]
    for (const it of items) covered.add(s(it.note_id))
    const rows = rowsFrom(items, byNote)
    await save(rows)
    imported += rows.length
  }
  console.log(`기존 run ${done.length}개에서 ${imported}개 저장 (재과금 없음)`)

  // 3) 남은 note 만 새로 수집
  const left = [...byNote.entries()].filter(([id]) => !covered.has(id))
  let spent = 0
  for (let i = 0; i < left.length; i += 20) {
    const batch = left.slice(i, i + 20)
    const est = batch.reduce((a, [, p]) => a + p.comments * 1.5, 0) * PRICE + 0.05
    if (spent + est > BUDGET_USD) throw new Error(`예산 초과 예상 — 누적 $${spent.toFixed(2)}`)
    const noteUrls = batch.map(([id]) => `https://www.xiaohongshu.com/explore/${id}`)
    const res = await fetch(`https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?token=${token}&timeout=900`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ noteUrls, urls: noteUrls, maxComments: 500, includeReplies: true }),
    })
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`)
    const items = (await res.json()) as Item[]
    const rows = rowsFrom(items, byNote)
    await save(rows)
    spent += items.length * PRICE + 0.05
    console.log(`신규 ${i + batch.length}/${left.length} · 저장 ${rows.length} · 누적 약 $${spent.toFixed(2)}`)
  }
  console.log(`완료 · 신규 수집 비용 약 $${spent.toFixed(2)} · note_id 못 푼 링크 ${unresolved}건`)
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
