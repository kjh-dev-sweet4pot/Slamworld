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
  const rows = (inf.data ?? []) as Row[]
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
