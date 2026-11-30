/**
 * 브랜드슬램 마케팅 → 회원사 매출 성장 사례 (내부용).
 * 매출 출처: OWM 리포트(report.optimacare.co.kr) 「브랜드 분석」 ERP 매칭 기준 월 매출 · 2026-11-30 15:32 스냅샷.
 *   11월은 29일까지. 브랜드 분석은 전체 매출의 약 62%(ERP 매칭분)만 집계.
 * 콘텐츠 출처: BoardingPass ai_contents (발행완료, 게시일 기준).
 * 숫자를 바꿀 땐 OWM 리포트에서 다시 읽어 이 파일만 고친다.
 */

export type Month = '2026-08' | '2026-09' | '2026-10' | '2026-11'
export const MONTHS: Month[] = ['2026-08', '2026-09', '2026-10', '2026-11']

/** OWM 전체 ERP 브랜드 매출(원) — 지점 개점 효과를 빼고 보기 위한 기준선 */
export const MARKET: Record<Month, number> = {
  '2026-08': 1_930_000_000,
  '2026-09': 2_260_000_000,
  '2026-10': 2_590_000_000,
  '2026-11': 2_740_000_000,
}

export interface RefContent {
  date: string
  handle: string
  platform: 'instagram' | 'xiaohongshu' | 'tiktok'
  views: number
  saves?: number
  shares?: number
  cost: number
  url: string
  /** 함께 노출된 브랜드 */
  brands: string
}

export interface GrowthCase {
  key: string
  brand: string
  /** OWM 입점(첫 매출) 달 */
  entered: string
  /** 입점 직후 효과가 섞였는지 */
  launchEffect: boolean
  sales: Record<Month, number>
  /** 그 달 BrandSlam 콘텐츠 게시 수 (발행완료, 게시일 기준) */
  posts: Record<Month, number>
  /** 강조할 달 */
  highlight: Month
  headline: string
  points: string[]
  refs: RefContent[]
}

const correa: RefContent = {
  date: '2026-09-28',
  handle: 'correa da silva laura',
  platform: 'instagram',
  views: 1_726_636,
  shares: 2_645,
  cost: 250_000,
  url: 'https://www.instagram.com/reel/Dd1SfUrB918/',
  brands: 'RXme · 닥터리엔장 · 옵티팜',
}

export const GROWTH_CASES: GrowthCase[] = [
  {
    key: 'rxme',
    brand: '알엑스미 (RXme)',
    entered: '2026-04',
    launchEffect: false,
    sales: { '2026-08': 26_740_000, '2026-09': 25_140_000, '2026-10': 32_380_000, '2026-11': 31_940_000 },
    posts: { '2026-08': 0, '2026-09': 117, '2026-10': 18, '2026-11': 12 },
    highlight: '2026-10',
    headline: '입점 6개월 차, 대형 릴스 2건 직후 10월 +29% (시장 +15%의 약 2배)',
    points: [
      '9/28 correa 릴스 172만 조회(원가 25만 원), 10/13 bytalitason 단독 릴스 300만 조회(원가 250만 원)',
      '9월 −6%로 정체하던 매출이 10월 3,238만 원(+29%)으로 반등, 11월에도 같은 수준 유지(+1%)',
      '입점(4월) 후 5개월이 지난 시점이라 입점 초기 효과가 아님',
    ],
    refs: [
      correa,
      { date: '2026-10-13', handle: 'bytalitason', platform: 'instagram', views: 3_003_221, shares: 1_202, cost: 2_500_000, url: 'https://www.instagram.com/reel/DebTQEESj2L/', brands: 'RXme 단독' },
      { date: '2026-11-02', handle: 'empress.ninaa', platform: 'instagram', views: 70_564, shares: 292, cost: 250_000, url: 'https://www.instagram.com/reel/DfPJCIEzddn/', brands: 'RXme 단독' },
    ],
  },
  {
    key: 'tocobo',
    brand: '토코보',
    entered: '2026-04',
    launchEffect: false,
    sales: { '2026-08': 11_040_000, '2026-09': 12_550_000, '2026-10': 17_850_000, '2026-11': 19_120_000 },
    posts: { '2026-08': 0, '2026-09': 100, '2026-10': 1, '2026-11': 5 },
    highlight: '2026-10',
    headline: '9월 말 다브랜드 콘텐츠 집중 직후 10월 +42% (시장 +15%의 약 3배), 11월도 +10%',
    points: [
      '9/23~9/29 샤오홍슈 다브랜드 콘텐츠 다수에 토코보 노출',
      '10월 1,785만 원(+42%) → 11월 1,912만 원(+10%)으로 두 달 연속 시장보다 빠르게 성장',
      '입점(4월) 후 6개월이 지난 시점이라 입점 초기 효과가 아님',
    ],
    refs: [
      { date: '2026-09-23', handle: '692d8fd7…', platform: 'xiaohongshu', views: 19_600, saves: 14, cost: 100_000, url: 'http://xhslink.com/o/AZO89V17wJI', brands: 'RXme · 닥터리엔장 · 옵티팜 · 텔로액트 · 토코보' },
      { date: '2026-09-28', handle: '693b4f4d…', platform: 'xiaohongshu', views: 10_417, saves: 48, cost: 100_000, url: 'http://xhslink.com/o/21qCm85Kuqe', brands: 'RXme · 닥터리엔장 · 옵티팜 · 텔로액트 · 토코보' },
      { date: '2026-11-16', handle: '680b573b…', platform: 'xiaohongshu', views: 138_000, saves: 426, cost: 2_000_000, url: 'https://www.xiaohongshu.com/explore/6afb00cb00000000160189f4', brands: 'RXme · 라보타치 · 옵티팜 · 텐더가든 · 토코보' },
    ],
  },
  {
    key: 'troubless',
    brand: '트러블레스',
    entered: '2025-12',
    launchEffect: false,
    sales: { '2026-08': 13_290_000, '2026-09': 13_150_000, '2026-10': 15_890_000, '2026-11': 15_900_000 },
    posts: { '2026-08': 0, '2026-09': 0, '2026-10': 15, '2026-11': 1 },
    highlight: '2026-10',
    headline: '정체(9월 −1%) 후 10월 +21%, 입점 10개월 차 브랜드의 재성장',
    points: [
      '10월 중순~말 샤오홍슈 콘텐츠(트러블레스·리포데이·헤브블루) 연속 게시, 10/31 건은 42만 조회',
      '10월 1,589만 원(+21%)으로 시장(+15%)보다 빠르게 성장, 11월 유지',
    ],
    refs: [
      { date: '2026-10-31', handle: '5ee0e999…', platform: 'xiaohongshu', views: 423_200, saves: 601, cost: 1_600_000, url: 'https://xhslink.cn/o/6c1PhBWCljn', brands: '트러블레스 · 리포데이 · 헤브블루' },
      { date: '2026-10-31', handle: '5d253aff…', platform: 'xiaohongshu', views: 74_600, saves: 90, cost: 1_750_000, url: 'https://xhslink.cn/o/8sTjfMiKouH', brands: '트러블레스 · 리포데이 · 헤브블루' },
      { date: '2026-10-19', handle: '5fe5e6cc…', platform: 'xiaohongshu', views: 25_800, saves: 24, cost: 1_000_000, url: 'https://xhslink.cn/o/22n6YVJbv83', brands: '트러블레스 · 리포데이 · 헤브블루' },
    ],
  },
  {
    key: 'optipharm',
    brand: '옵티팜 (PB)',
    entered: '2026-09',
    launchEffect: true,
    sales: { '2026-08': 490_000, '2026-09': 235_000_000, '2026-10': 331_000_000, '2026-11': 281_000_000 },
    posts: { '2026-08': 118, '2026-09': 135, '2026-10': 29, '2026-11': 8 },
    highlight: '2026-10',
    headline: '입점 초기 + 9월 말 콘텐츠 132건 집중 → 점유율 최고, 콘텐츠 감소 후 하락',
    points: [
      '9/21~9/30에 옵티팜 콘텐츠 132건 게시. 그 주 매출 비중 9.2%로 최고, 이후 4주간 주 8천만 원대 유지',
      '10월 게시 29건 → 11월 8건으로 줄자 비중 9% → 6%로 하락(같은 기간 OWM 전체 매출은 증가)',
      '9월 입점이라 10월 +41%에는 출시 효과가 섞여 있음 — 「콘텐츠량과 점유율」로 설명',
    ],
    refs: [
      correa,
      { date: '2026-09-21', handle: '라우루빙', platform: 'xiaohongshu', views: 214_000, saves: 672, cost: 1_500_000, url: 'http://xhslink.com/o/ADCQcSe4QEj', brands: 'RXme · 닥터리엔장 · 옵티팜' },
      { date: '2026-10-22', handle: '680b573b…', platform: 'xiaohongshu', views: 148_833, saves: 1_145, cost: 2_000_000, url: 'https://www.xiaohongshu.com/discovery/item/6ad9ce59000000002c01dcab', brands: '나인위시스 · 닥터리엔장 · 옵티팜' },
    ],
  },
]

/** 옵티팜 주별 매출(원)·OWM 전체 대비 비중 — 옵티팜 PB 일별 매출 합산 */
export const OPTIPHARM_WEEKLY: { week: string; sales: number; share: number; posts: number | null }[] = [
  { week: '8/31', sales: 8_680_000, share: 1.0, posts: 0 },
  { week: '9/7', sales: 51_590_000, share: 5.9, posts: 1 },
  { week: '9/14', sales: 73_800_000, share: 8.3, posts: 2 },
  { week: '9/21', sales: 80_640_000, share: 9.2, posts: 59 },
  { week: '9/28', sales: 84_940_000, share: 9.0, posts: 74 },
  { week: '10/5', sales: 81_200_000, share: 8.9, posts: null },
  { week: '10/12', sales: 78_450_000, share: 8.5, posts: null },
  { week: '10/19', sales: 81_340_000, share: 8.5, posts: null },
  { week: '10/26', sales: 71_550_000, share: 7.6, posts: null },
  { week: '11/2', sales: 74_180_000, share: 7.4, posts: null },
  { week: '11/9', sales: 85_510_000, share: 7.6, posts: null },
  { week: '11/16', sales: 62_480_000, share: 6.0, posts: null },
  { week: '11/23', sales: 64_240_000, share: 6.1, posts: null },
]

export const growth = (s: Record<Month, number>, m: Month) => {
  const i = MONTHS.indexOf(m)
  if (i <= 0 || !s[MONTHS[i - 1]]) return null
  return (s[m] / s[MONTHS[i - 1]] - 1) * 100
}

/**
 * 콘텐츠 → 다음 달 매출 상관 (브랜드·월 단위).
 * x = 그 달 BrandSlam 콘텐츠 조회수 합(발행완료, 게시일 기준, 링크 중복 제거)
 * y = 다음 달 브랜드 성장률 − 같은 달 OWM 전체 성장률 (%p, 지점 개점 효과 제거)
 * 대상: OWM 월 매출 1,000만 원 이상 회원사. 옵티팜 8→9월(입점 달)은 제외.
 */
export interface LagPoint {
  brand: string
  period: string
  views: number
  excess: number
}
export const LAG_POINTS: LagPoint[] = [
  { brand: 'RXme', period: '8→9월', views: 0, excess: -23 },
  { brand: 'RXme', period: '9→10월', views: 2_445_041, excess: 14 },
  { brand: 'RXme', period: '10→11월', views: 3_113_486, excess: -5 },
  { brand: '토코보', period: '8→9월', views: 0, excess: -3 },
  { brand: '토코보', period: '9→10월', views: 375_560, excess: 27 },
  { brand: '토코보', period: '10→11월', views: 9_711, excess: 1 },
  { brand: '트러블레스', period: '8→9월', views: 0, excess: -18 },
  { brand: '트러블레스', period: '9→10월', views: 0, excess: 6 },
  { brand: '트러블레스', period: '10→11월', views: 726_105, excess: -6 },
  { brand: '옵티팜', period: '9→10월', views: 2_742_401, excess: 26 },
  { brand: '옵티팜', period: '10→11월', views: 534_241, excess: -21 },
  { brand: '닥터리엔장', period: '8→9월', views: 1_729_892, excess: -21 },
  { brand: '닥터리엔장', period: '9→10월', views: 2_667_562, excess: -27 },
  { brand: '닥터리엔장', period: '10→11월', views: 503_789, excess: -12 },
  { brand: '리포데이', period: '8→9월', views: 0, excess: -23 },
  { brand: '리포데이', period: '9→10월', views: 0, excess: -13 },
  { brand: '리포데이', period: '10→11월', views: 717_584, excess: -11 },
  { brand: '헤브블루', period: '8→9월', views: 0, excess: -19 },
  { brand: '헤브블루', period: '9→10월', views: 0, excess: -31 },
  { brand: '헤브블루', period: '10→11월', views: 711_688, excess: -3 },
]

export function pearson(pts: { views: number; excess: number }[]) {
  const n = pts.length
  const mx = pts.reduce((a, p) => a + p.views, 0) / n
  const my = pts.reduce((a, p) => a + p.excess, 0) / n
  let sxy = 0
  let sxx = 0
  let syy = 0
  for (const p of pts) {
    sxy += (p.views - mx) * (p.excess - my)
    sxx += (p.views - mx) ** 2
    syy += (p.excess - my) ** 2
  }
  return sxy / Math.sqrt(sxx * syy)
}
