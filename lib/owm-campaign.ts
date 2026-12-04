/** OWM 12월 캠페인 — 타입 · 계정별 보기 (순수 함수, 클라이언트에서도 import 가능. 데이터는 owm-campaign-data.ts) */
import type { AccessSession } from './access'

export type CampaignStatus = 'fixed' | 'schedule' | 'nego' | 'contact' | 'recruit'

export interface CampaignPerson {
  tier: string
  name: string
  region: string
  platform: string
  followers: number
  status: CampaignStatus
  statusRaw: string
  brands: string[]
  format: string
  /** 콘텐츠 원가 = 단가 × 배정 브랜드 수. 숨김 계정엔 null */
  cost: number | null
  est: number
  lo: number
  hi: number
  src: string
  /** 프로필 링크 (시트) */
  url?: string
  /** DB 행 id (수정·삭제용) */
  id?: string
  /** 1회 단가(원) — full 계정에만 */
  rate?: number | null
  /** 실조회수 (나중에 채움) */
  actual?: number | null
  /** 가이드라인·필수 장면 (시트) */
  guideline?: string
  /** 프로필 사진 (BP storage profile-photos) */
  avatar?: string | null
  /** 배정 제품 (시트 「배정 제품」) */
  products?: string
}

export interface CampaignStore {
  name: string
  region: string
  direction: string
  people: CampaignPerson[]
}

/** 수집값 (BP DB owm_campaign_views 한 줄) */
export interface ViewOverlay {
  name: string
  est: number
  lo: number
  hi: number
  src: string | null
  collected_at: string | null
}

export interface CampaignView {
  stores: CampaignStore[]
  /** 원가 표시 여부 (meeting 계정은 false) */
  showCost: boolean
  /** 브랜드별 원가 섹션 표시 여부 */
  showBrands: boolean
  /** partner 계정이면 그 브랜드 */
  brand: string | null
  /** 예상 조회수 기준일 (수집값 중 가장 최근, 없으면 시트 기준일) */
  viewsAsof: string
  /** 수정·삭제 가능 (full 계정 + DB 데이터일 때) */
  canEdit?: boolean
  /** 브랜드별 진행 제품 (공식 이미지·링크) */
  catalog?: CatalogItem[]
}

export interface CatalogItem {
  id: string
  brand: string
  product: string
  image: string | null
  url: string | null
  note: string
  /** 검수 완료 — 미완료면 외부 계정엔 이미지·링크를 숨김 */
  verified: boolean
}

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '')

/** 이름 기준으로 수집값을 덮어쓴다. 0이면(수집 실패) 덮어쓰지 않음 */
export function applyOverlay(stores: CampaignStore[], overlay: ViewOverlay[]): CampaignStore[] {
  const m = new Map(overlay.filter(o => o.est > 0).map(o => [norm(o.name), o]))
  return stores.map(s => ({
    ...s,
    people: s.people.map(p => {
      const o = m.get(norm(p.name))
      return o ? { ...p, est: o.est, lo: o.lo || o.est, hi: o.hi || o.est, src: o.src ?? p.src } : p
    }),
  }))
}

/**
 * 계정별 보기
 * - full: 전부
 * - meeting(OWM 미팅용): 인플루언서별 원가·브랜드별 섹션 숨김
 * - partner: 자기 브랜드가 배정된 인플루언서만, 원가는 자기 브랜드 몫(단가 1회분)만, 다른 브랜드명 숨김
 */
export function viewFor(session: AccessSession, stores: CampaignStore[], viewsAsof: string): CampaignView {
  if (session.kind === 'full') return { stores, showCost: true, showBrands: true, brand: null, viewsAsof, canEdit: stores.some(s => s.people.some(p => p.id)) }
  if (session.kind === 'meeting') {
    return { stores: stores.map(s => ({ ...s, people: s.people.map(p => ({ ...p, cost: null, rate: null })) })), showCost: false, showBrands: false, brand: null, viewsAsof }
  }
  const brand = session.brand ?? ''
  const b = norm(brand)
  return {
    stores: stores
      .map(s => ({
        ...s,
        people: s.people
          .filter(p => p.brands.some(x => norm(x) === b))
          .map(p => ({ ...p, cost: p.cost == null ? null : Math.round(p.cost / p.brands.length), rate: null, brands: [brand] })),
      }))
      .filter(s => s.people.length > 0),
    showCost: true,
    showBrands: false,
    brand,
    viewsAsof,
  }
}
