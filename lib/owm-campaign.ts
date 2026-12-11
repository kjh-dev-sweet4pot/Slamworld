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
  /** 제품 칸용 브랜드 (옵티팜 포함 — brands는 원가 계산용이라 옵티팜 제외) */
  prodBrands?: string[]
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
          .map(p => ({ ...p, cost: p.cost == null ? null : Math.round(p.cost / p.brands.length), rate: null, brands: [brand], prodBrands: [brand] })),
      }))
      .filter(s => s.people.length > 0),
    showCost: true,
    showBrands: false,
    brand,
    viewsAsof,
  }
}

/** 이 사람의 배정 제품 글(products, 시트 「배정 제품」 그대로)에서 브랜드 b 부분을 찾아 카탈로그와 맞춘다.
 *  "바이옴앰플/아이크림"처럼 '/'로 나뉜 제품은 각각 맞추고(괄호 안 '/'는 그대로), 제품마다 낱말이 가장 많이 겹치는 것만 고른다.
 *  글이 없으면 그 브랜드 제품 전부, 글은 있는데 못 맞추면 빈 배열(화면엔 시트 글 그대로) */
const words = (s: string) => s.toLowerCase().replace(/[()（）·,+]/g, ' ').split(/\s+/).filter(w => w.length >= 2)
export const pickCat = <C extends { product: string; note?: string | null }>(cs: C[] | undefined, products: string | undefined, b: string): C[] => {
  if (!cs?.length) return []
  const seg = (products ?? '').split(/\s*·\s*/).find(x => x.toLowerCase().startsWith(b.toLowerCase()))?.slice(b.length).trim()
  if (seg === undefined) return (products ?? '').trim() ? [] : cs
  if (!seg) return cs.length === 1 ? cs : []
  const out = new Set<C>()
  for (const part of seg.split(/\s*\/\s*(?![^()]*\))/).filter(Boolean)) {
    const ws = words(part)
    const hay = (c: C) => `${c.product} ${c.note ?? ''}`.toLowerCase()
    const score = (c: C) => ws.filter(w => hay(c).includes(w)).length
    const best = Math.max(0, ...cs.map(score))
    if (best > 0) cs.filter(c => score(c) === best).forEach(c => out.add(c))
  }
  return [...out]
}

/** 브랜드별 필수 소구점 (12/11 전달본) — 콘텐츠에 꼭 들어가야 하는 메시지 */
/** key: 카탈로그 제품명·메모에서 찾을 말 (사진 고르기용) */
export const SELLING_POINTS: { brand: string; product: string; key: string; points: string[] }[] = [
  { brand: '텐더가든', key: '세럼', product: '듀얼 부스팅 세럼 미스트', points: ['넣고, 녹이고, 뿌리면 끝. 텐더가든 물광 타블렛 세럼이에요.'] },
  { brand: '스킨스탠다드', key: '덱스판테놀', product: '더하기세럼 덱스판테놀', points: ['일반 약국 제품보다 판테놀이 15배 더 들어 있어요'] },
  { brand: '옵티팜', key: '알두린', product: '알두린 크림', points: ['온천수로 수분을 채우고, 피부 장벽을 구성하는 지질 성분의 3:1:1 밸런스로 수분이 빠져나가지 않도록 돕는 수분크림'] },
  { brand: 'rxme', key: '레티포어', product: '레티포어', points: ['세 가지 레티노이드를 한 크림에 담아 모공과 피부결을 관리하는 크림'] },
  { brand: '토코보', key: '립', product: '오버나이트 립마스크', points: ['입술각질에 효과적인 고보습 비타민 립마스크'] },
  { brand: '리포데이', key: '이너뷰티', product: '이너뷰티 SET (우먼플러스 + 글로우핏)', points: ['재구매율 1위! 마시는 PDRN & 젤리 세트. 아침 해독, 붓기엔 우먼플러스, 저녁 피부 재생 관리엔 글로우핏을 추천드려요!'] },
  {
    brand: '유이크',
    key: '리쥬바이옴',
    product: '리쥬바이옴 앰플 / 아이크림',
    points: [
      '리쥬바이옴 앰플 — 피부 탄력과 주름 케어를 위한 특허 원료 리쥬바이옴과 밀크 엑소좀을 함유한 안티에이징 앰플',
      '리쥬바이옴 아이크림 — 특허 원료 리쥬바이옴과 EMS 디바이스를 결합한 일체형 안티에이징 아이크림',
      '(참고) 리쥬바이옴: 지놈앤컴퍼니의 독자 특허 마이크로바이옴 원료. 피부 마이크로바이옴 균형과 탄력·주름 케어를 위한 안티에이징 원료',
    ],
  },
]
