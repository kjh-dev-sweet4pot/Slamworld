#!/usr/bin/env node
/**
 * OWM 12월 캠페인 예상 조회수 → BP DB owm_campaign_influencers(est·est_lo·est_hi·est_src) 갱신 (이름으로 매칭). /owm-campaign 은 새로고침하면 바로 반영된다 (배포 불필요).
 *
 *   node scripts/push-owm-views.mjs <views.json>
 *
 * views.json = [{ "name": "敏珠在首尔", "est": 13719, "lo": 2823, "hi": 17835, "src": "샤오홍슈 게시물 10개 중 상위 4개 평균" }, ...]
 *   name 은 시트 인플루언서 이름 그대로 (공백·대소문자 무시하고 매칭). est 0 은 건너뜀.
 *   owm-data.json 처럼 [{ name(지점), people: [...] }] 모양도 받는다.
 */
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

for (const f of ['.env', '.env.local']) {
  try {
    for (const line of readFileSync(f, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  } catch {}
}

const file = process.argv[2]
if (!file) {
  console.error('사용법: node scripts/push-owm-views.mjs <views.json>')
  process.exit(1)
}
let rows = JSON.parse(readFileSync(file, 'utf8'))
if (rows[0]?.people) rows = rows.flatMap(s => s.people)
const now = new Date().toISOString()
rows = rows
  .filter(r => r.name && Number(r.est) > 0)
  .map(r => ({ name: String(r.name).trim(), est: Math.round(r.est), lo: Math.round(r.lo || r.est), hi: Math.round(r.hi || r.est), src: r.src ?? null, collected_at: r.collected_at ?? now }))

const url = process.env.BP_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.BP_SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('BP_SUPABASE_URL / BP_SUPABASE_SERVICE_ROLE_KEY 가 필요합니다.')
  process.exit(1)
}
const db = createClient(url, key, { auth: { persistSession: false } })
let n = 0
for (const r of rows) {
  const { data, error } = await db.from('owm_campaign_influencers').update({ est: r.est, est_lo: r.lo, est_hi: r.hi, est_src: r.src ?? '', updated_at: r.collected_at }).ilike('name', r.name).select('id')
  if (error) {
    console.error('저장 실패:', r.name, error.message)
    process.exit(1)
  }
  if (!data?.length) console.warn('이름 없음:', r.name)
  n += data?.length ?? 0
}
console.log(`owm_campaign_influencers ${n}명 갱신 (${now.slice(0, 16)})`)
