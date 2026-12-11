/** OWM 12월 캠페인 — BP DB(owm_campaign_stores · owm_campaign_influencers) 읽기·쓰기. 서버 전용 (단가 포함) */
import { createClient } from '@supabase/supabase-js'
import type { CampaignStatus, CampaignStore, CatalogItem } from './owm-campaign'

/** 옵티팜은 전체 콘텐츠에 노출 — 원가 합계엔 넣지 않고, 브랜드별 섹션에만 단가 합으로 표시 (page) */
export const ALL_BRAND = '옵티팜'

export const STATUSES: CampaignStatus[] = ['fixed', 'schedule', 'nego', 'contact', 'recruit']

export function bpAdmin() {
  const url = process.env.BP_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.BP_SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

type Row = {
  id: string; store: string; sort: number; tier: string; name: string; region: string; platform: string; followers: number
  url: string | null; status: CampaignStatus; status_raw: string; brands: string[]; format: string; rate_krw: number
  est: number; est_lo: number; est_hi: number; est_src: string; actual_views: number | null; updated_at: string; products: string; avatar_url: string | null; guideline: string
}

/** DB → 화면 구조. 테이블이 없거나 비어 있으면 null (시트 스냅샷으로 대체) */
export async function loadCampaignFromDb(): Promise<{ stores: CampaignStore[]; asof: string; catalog: CatalogItem[] } | null> {
  const db = bpAdmin()
  if (!db) return null
  const [cat, st, inf] = await Promise.all([
    db.from('owm_campaign_products').select('id, brand, product, image_url, url, note, verified').order('sort'),
    db.from('owm_campaign_stores').select('name, region, direction, sort').order('sort'),
    db.from('owm_campaign_influencers').select('*').order('sort'),
  ])
  if (st.error || inf.error || !st.data?.length) {
    if (st.error || inf.error) console.warn('owm_campaign db:', st.error?.message ?? inf.error?.message)
    return null
  }
  const rows = await rosterFromBp(db, (inf.data ?? []) as Row[])
  const stores: CampaignStore[] = st.data.map(s => ({
    name: s.name,
    region: s.region,
    direction: s.direction,
    people: rows.filter(r => r.store === s.name).map(r => {
      const brands = (r.brands ?? []).filter(b => b !== ALL_BRAND)
      return {
      id: r.id,
      tier: r.tier,
      name: r.name,
      region: r.region,
      platform: r.platform,
      followers: Number(r.followers) || 0,
      status: r.status,
      statusRaw: r.status_raw,
      brands,
      prodBrands: r.brands ?? [],
      products: r.products ?? '',
      avatar: r.avatar_url,
      guideline: r.guideline ?? '',
      format: r.format,
      rate: Number(r.rate_krw) || 0,
      cost: (Number(r.rate_krw) || 0) * brands.length,
      est: Number(r.actual_views ?? r.est) || 0,
      lo: Number(r.actual_views ?? r.est_lo) || 0,
      hi: Number(r.actual_views ?? r.est_hi) || 0,
      src: r.actual_views != null ? '실조회수' : r.est_src,
      actual: r.actual_views,
      url: r.url ?? undefined,
    }}),
  }))
  const asof = rows.reduce((a, r) => (r.updated_at > a ? r.updated_at : a), '').slice(0, 10)
  const catalog: CatalogItem[] = (cat.data ?? []).map(c => ({ id: c.id, brand: c.brand, product: c.product, image: c.image_url, url: c.url, note: c.note, verified: !!c.verified }))
  return { stores, asof, catalog }
}

const str = (v: unknown, n = 300) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const int = (v: unknown) => {
  const x = Math.round(Number(String(v ?? '').replace(/[^\d.-]/g, '')))
  return Number.isFinite(x) && x >= 0 ? x : 0
}

/** 수정 폼 입력 → DB 컬럼 (보낸 칸만) */
export function toRow(b: Record<string, unknown>) {
  const r: Record<string, unknown> = {}
  if ('store' in b) r.store = str(b.store, 40)
  if ('tier' in b) r.tier = str(b.tier, 40)
  if ('name' in b) r.name = str(b.name, 80)
  if ('region' in b) r.region = str(b.region, 20)
  if ('platform' in b) r.platform = str(b.platform, 20)
  if ('followers' in b) r.followers = int(b.followers)
  if ('url' in b) r.url = str(b.url, 500) || null
  if ('status' in b) r.status = STATUSES.includes(b.status as CampaignStatus) ? b.status : 'nego'
  if ('statusRaw' in b) r.status_raw = str(b.statusRaw, 200)
  if ('brands' in b) r.brands = (Array.isArray(b.brands) ? b.brands : String(b.brands ?? '').split(/[·,]/)).map(x => str(x, 30)).filter(x => x && x !== ALL_BRAND).slice(0, 8)
  if ('format' in b) r.format = str(b.format, 1000)
  if ('guideline' in b) r.guideline = str(b.guideline, 2000)
  if ('avatar' in b) r.avatar_url = str(b.avatar, 1000) || null
  if ('products' in b) r.products = str(b.products, 1000)
  if ('rate' in b) r.rate_krw = int(b.rate)
  if ('est' in b) {
    r.est = int(b.est)
    r.est_src = '직접 입력'
  }
  if ('lo' in b) r.est_lo = int(b.lo)
  if ('hi' in b) r.est_hi = int(b.hi)
  if ('actual' in b) r.actual_views = b.actual === '' || b.actual == null ? null : int(b.actual)
  r.updated_at = new Date().toISOString()
  return r
}

/** 보딩패스 배정 → 캠페인 명단. 사람·지점·브랜드·방문일은 BP 배정(12월방문 시트 IdenValue)이 기준,
 *  사진·예상 조회수·콘텐츠 형식·가이드·단가는 owm_campaign_influencers 에서 이름으로 찾아 붙인다 */
const PLACEHOLDER_VISIT = '2026-01-01'
/** BP 회원사 이름 → 캠페인 제품 목록의 브랜드 이름 */
const BRAND_ALIAS: Record<string, string> = { rxme: 'rxme', uiq: '유이크' }
const nameKey = (n: string) => ((n.match(/\(@?([^)]+)\)/) ?? [])[1] ?? n).replace(/[\s@]/g, '').toLowerCase()
const storeName = (s: string) => s.trim().replace(/점$/, '')
type Alloc = {
  sheet_iden: string; status: string; visit_date: string | null; sheet_tier: string | null; sheet_region: string | null
  influencers: { name: string | null } | null; companies: { name: string | null } | null; stores: { name: string | null } | null
}

async function rosterFromBp(db: NonNullable<ReturnType<typeof bpAdmin>>, extra: Row[]): Promise<Row[]> {
  const { data, error } = await db
    .from('allocations')
    .select('sheet_iden,status,visit_date,sheet_tier,sheet_region,influencers(name),companies(name),stores(name)')
    .not('sheet_iden', 'is', null)
    .gte('created_at', '2026-12-01')
    .lt('created_at', '2027-01-01')
  if (error || !data?.length) {
    if (error) console.warn('owm_campaign bp allocations:', error.message)
    return extra // BP를 못 읽으면 예전 표로
  }
  const byName = new Map(extra.map(r => [nameKey(r.name), r]))
  const people = new Map<string, Alloc[]>()
  for (const a of data as unknown as Alloc[]) people.set(a.sheet_iden, [...(people.get(a.sheet_iden) ?? []), a])
  const out: Row[] = []
  let sort = 0
  for (const [iden, list] of people) {
    const live = list.filter(a => a.status !== 'cancelled')
    if (!live.length) continue // 전부 취소된 사람은 빼기
    const a0 = live[0]
    const name = a0.influencers?.name?.trim() || iden
    const x = byName.get(nameKey(name))
    const date = live.map(a => a.visit_date).find(d => d && d !== PLACEHOLDER_VISIT) ?? null
    const brands = [...new Set(live.map(a => a.companies?.name?.trim()).filter((b): b is string => !!b))]
    out.push({
      id: x?.id ?? `bp-${iden}`,
      store: storeName(a0.stores?.name ?? x?.store ?? '미정'),
      sort: x?.sort ?? 1000 + sort++,
      tier: x?.tier || a0.sheet_tier || '',
      name: x?.name ?? name,
      region: x?.region || (a0.sheet_region ?? '').replace(/권$/, ''),
      platform: x?.platform ?? '',
      followers: x?.followers ?? 0,
      url: x?.url ?? null,
      status: date ? 'fixed' : 'schedule',
      status_raw: date ? `${Number(date.slice(5, 7))}/${Number(date.slice(8))} 방문` : '일정 조율',
      brands: brands.map(b => BRAND_ALIAS[b.toLowerCase()] ?? b),
      format: x?.format ?? '',
      rate_krw: x?.rate_krw ?? 0,
      est: x?.est ?? 0, est_lo: x?.est_lo ?? 0, est_hi: x?.est_hi ?? 0, est_src: x?.est_src ?? '수집 필요',
      actual_views: x?.actual_views ?? null,
      updated_at: x?.updated_at ?? '',
      products: x?.products ?? '',
      avatar_url: x?.avatar_url ?? null,
      guideline: x?.guideline ?? '',
    })
  }
  return out.sort((a, b) => a.sort - b.sort)
}
