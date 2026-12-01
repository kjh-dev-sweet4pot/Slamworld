/**
 * 브랜드슬램 마케팅 → 회원사 매출 성장 사례 (내부용).
 * 매출 출처: OWM 리포트(report.optimacare.co.kr) 「브랜드 분석」 ERP 매칭 기준 월 매출 · 2026-11-30 15:32 스냅샷.
 *   11월은 29일까지. 브랜드 분석은 전체 매출의 약 62%(ERP 매칭분)만 집계.
 * 콘텐츠 출처: BoardingPass ai_contents (발행완료, 게시일 기준). 11월 지표 12/01 재수집 반영.
 * 숫자를 바꿀 땐 OWM 리포트에서 다시 읽어 이 파일만 고친다.
 */

export type Month = '2026-07' | '2026-08' | '2026-09' | '2026-10' | '2026-11'
export const MONTHS: Month[] = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']

/** OWM 전체 ERP 브랜드 매출(원) — 지점 개점 효과를 빼고 보기 위한 기준선 */
export const MARKET: Record<Month, number> = {
  '2026-07': 1_320_000_000,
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

/** 조회·좋아요·저장·공유·댓글 */
export type Eng = { v: number; l: number; s: number; sh: number; c: number }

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
  /** 그 달 콘텐츠 조회·좋아요·저장·공유·댓글 합 (없는 달은 생략) */
  eng: Partial<Record<Month, Eng>>
  /** 회원사 로그인 브랜드명 (lib/access-server PARTNER_LOGIN_SLUGS 값). 없으면 회원사 화면 없음 */
  partner?: string
  /** 로고 (public/brands, BP와 같은 파일) — 없으면 이니셜 */
  logo?: string
  /** 카드 대표색 (브랜드 컬러 — 확정되면 교체) */
  color: string
  /** A = 매출 전환 근거 강함, B = 가능성 있음(단서 포함) */
  tier: 'A' | 'B'
  /** 그래프 위 한 줄 요약 (예: 9월 100건 → 10월 +42%) */
  summary: string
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
    sales: { '2026-07': 17610000, '2026-08': 26_740_000, '2026-09': 25_140_000, '2026-10': 32_380_000, '2026-11': 31_940_000 },
    posts: { '2026-07': 0, '2026-08': 0, '2026-09': 117, '2026-10': 18, '2026-11': 12 },
    eng: { '2026-09': { v: 2445041, l: 10516, s: 2915, sh: 2931, c: 410 }, '2026-10': { v: 3113486, l: 24512, s: 412, sh: 1472, c: 227 }, '2026-11': { v: 247371, l: 2077, s: 843, sh: 320, c: 193 } },
    partner: 'Rxme',
    logo: '/brands/rxme.png',
    color: '#1d4ed8',
    tier: 'A',
    summary: '9월 117건 → 10월 +29% (시장 +15%)',
    highlight: '2026-10',
    headline: '입점 6개월 차, 대형 릴스 2건 직후 10월 +29% (시장 +15%의 약 2배)',
    points: [
      '9/28 correa 릴스 172만 조회, 10/13 bytalitason 단독 릴스 300만 조회',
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
    sales: { '2026-07': 7750000, '2026-08': 11_040_000, '2026-09': 12_550_000, '2026-10': 17_850_000, '2026-11': 19_120_000 },
    posts: { '2026-07': 0, '2026-08': 0, '2026-09': 100, '2026-10': 1, '2026-11': 5 },
    eng: { '2026-09': { v: 375560, l: 3191, s: 653, sh: 207, c: 128 }, '2026-10': { v: 9711, l: 323, s: 60, sh: 18, c: 3 }, '2026-11': { v: 135333, l: 1549, s: 757, sh: 6, c: 75 } },
    partner: '토코보',
    logo: '/brands/tocobo.png',
    color: '#ea580c',
    tier: 'A',
    summary: '9월 100건 → 10월 +42% (시장 +15%)',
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
    key: 'optipharm',
    brand: '옵티팜 (PB)',
    entered: '2026-09',
    launchEffect: true,
    sales: { '2026-07': 0, '2026-08': 490_000, '2026-09': 235_000_000, '2026-10': 331_000_000, '2026-11': 281_000_000 },
    posts: { '2026-07': 0, '2026-08': 118, '2026-09': 135, '2026-10': 29, '2026-11': 8 },
    eng: { '2026-08': { v: 1593679, l: 8862, s: 2681, sh: 397, c: 351 }, '2026-09': { v: 2742401, l: 11407, s: 3010, sh: 3697, c: 518 }, '2026-10': { v: 534241, l: 6011, s: 2558, sh: 324, c: 282 }, '2026-11': { v: 173951, l: 1969, s: 830, sh: 18, c: 150 } },
    partner: '옵티팜',
    color: '#0f766e',
    tier: 'A',
    summary: '9월 135건 → 10월 +41%, 콘텐츠 감소 후 11월 −13%',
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
  {
    key: 'pyderin',
    brand: '피더린',
    entered: '2026-03',
    launchEffect: false,
    sales: { '2026-07': 20_350_000, '2026-08': 48_780_000, '2026-09': 77_780_000, '2026-10': 154_000_000, '2026-11': 339_000_000 },
    posts: { '2026-07': 9, '2026-08': 3, '2026-09': 0, '2026-10': 0, '2026-11': 0 },
    eng: { '2026-07': { v: 428108, l: 779, s: 897, sh: 97, c: 106 }, '2026-08': { v: 13940, l: 713, s: 73, sh: 34, c: 26 } },
    logo: '/brands/pyderin.png',
    color: '#0891b2',
    tier: 'B',
    summary: '6~7월 15건 → 8월 +140% (시장 +46%) — 초기 불씨',
    highlight: '2026-08',
    headline: '6~7월 콘텐츠로 정체를 깨고 8월 +140%, 이후 4개월 연속 급성장의 출발점',
    points: [
      '6월 urchin.sh 릴스 43만 조회·저장 3,792 등 6~7월 15건, 합계 약 105만 조회',
      '7월 +2%로 정체하던 매출이 8월 4,878만 원(+140%, 시장 +46%의 3배)으로 점프',
      '이후 9월 +59% → 10월 +97% → 11월 +126%로 OWM 브랜드 2위까지 성장 — 8월 이후 성장은 다른 요인도 커서 「초기 불씨」로 표현',
    ],
    refs: [
      { date: '2026-06-12', handle: 'urchin.sh', platform: 'instagram', views: 432_399, saves: 3_792, shares: 367, cost: 0, url: 'https://www.instagram.com/reel/DaVBW_MS3QL/', brands: '피더린' },
      { date: '2026-07-24', handle: 'ymmty30', platform: 'instagram', views: 105_772, saves: 251, cost: 0, url: 'https://www.instagram.com/reel/DdEN9cVzfjp/', brands: '피더린' },
      { date: '2026-06-25', handle: 'non.choco', platform: 'instagram', views: 84_755, saves: 1_360, shares: 65, cost: 0, url: 'https://www.instagram.com/reel/Dayo9jizo51/', brands: '피더린' },
    ],
  },
  {
    key: 'drlienjang',
    brand: '닥터리엔장',
    entered: '2025-12',
    launchEffect: false,
    sales: { '2026-07': 271_000_000, '2026-08': 460_000_000, '2026-09': 441_000_000, '2026-10': 390_000_000, '2026-11': 365_000_000 },
    posts: { '2026-07': 0, '2026-08': 123, '2026-09': 122, '2026-10': 20, '2026-11': 1 },
    eng: { '2026-08': { v: 1729892, l: 13073, s: 6295, sh: 1278, c: 380 }, '2026-09': { v: 2667562, l: 10663, s: 2909, sh: 2942, c: 407 }, '2026-10': { v: 503789, l: 5513, s: 2412, sh: 276, c: 226 }, '2026-11': { v: 13167, l: 131, s: 38, sh: 1, c: 27 } },
    partner: '닥터 리앤장',
    logo: '/brands/drlienjang.png',
    color: '#be123c',
    tier: 'B',
    summary: '8월 123건 → 같은 달 +70% (시장 +46%), OWM 매출 1위 유지',
    highlight: '2026-08',
    headline: '8월 콘텐츠 123건 집중, 그 달 매출 +70% — 2.71억 → 4.6억으로 OWM 브랜드 1위 굳힘',
    points: [
      '8월 샤오홍슈 중심 123건 · 173만 조회 · 저장 6,295 (전 브랜드 중 최다 저장)',
      '8월 매출 4.6억 원(+70%)으로 시장(+46%)보다 빠르게 성장, 이후에도 월 3.6억~4.4억 원대로 1위 유지',
      '9~10월은 경쟁 브랜드(피더린) 급성장으로 소폭 하락 — 성장률보다 「1위 유지」로 설명',
    ],
    refs: [
      { date: '2026-08-26', handle: '95497272171', platform: 'xiaohongshu', views: 273_200, saves: 767, cost: 0, url: 'http://xhslink.com/o/8b2WKQVRsEv', brands: '닥터리엔장 · 텔로액트 · 옵티팜' },
      { date: '2026-08-26', handle: '6925530760', platform: 'xiaohongshu', views: 204_400, saves: 466, cost: 0, url: 'https://www.xiaohongshu.com/explore/6a8e5e21000000000402a022', brands: '닥터리엔장' },
      { date: '2026-08-24', handle: '9476704632', platform: 'xiaohongshu', views: 104_000, saves: 242, cost: 0, url: 'http://xhslink.com/o/2Hdee6IAPPI', brands: '닥터리엔장' },
    ],
  },
  {
    key: 'telloact',
    brand: '텔로액트',
    entered: '2026-07',
    launchEffect: true,
    sales: { '2026-07': 300_000, '2026-08': 1_950_000, '2026-09': 3_150_000, '2026-10': 3_060_000, '2026-11': 2_010_000 },
    posts: { '2026-07': 2, '2026-08': 158, '2026-09': 116, '2026-10': 0, '2026-11': 0 },
    eng: { '2026-07': { v: 26400, l: 121, s: 6, sh: 14, c: 11 }, '2026-08': { v: 2750079, l: 14456, s: 5249, sh: 502, c: 539 }, '2026-09': { v: 435878, l: 3965, s: 681, sh: 984, c: 229 } },
    partner: 'TeloAct',
    logo: '/brands/teloact.png',
    color: '#7c3aed',
    tier: 'B',
    summary: '8월 158건 → 9월 +62% (시장 +17%), 콘텐츠 중단 후 11월 −32%',
    highlight: '2026-09',
    headline: '8~9월 274건으로 30만 원 → 315만 원(10배), 콘텐츠가 멈추자 하락',
    points: [
      '8월 샤오홍슈 珊珊来了·Nancy菜团子 각 43만 조회 등 158건 · 275만 조회',
      '7월 30만 원(입점) → 8월 195만 → 9월 315만 원(+62%, 시장 +17%)',
      '10월부터 콘텐츠 0건 → 11월 201만 원(−32%) — 콘텐츠와 매출이 함께 움직인 사례. 매출 규모는 아직 작음',
    ],
    refs: [
      { date: '2026-08-03', handle: '珊珊来了', platform: 'xiaohongshu', views: 439_600, saves: 1_163, cost: 0, url: 'https://www.xiaohongshu.com/discovery/item/6a70237f000000002500e201', brands: '텔로액트' },
      { date: '2026-08-03', handle: 'Nancy菜团子', platform: 'xiaohongshu', views: 426_600, saves: 991, shares: 23, cost: 0, url: 'https://www.xiaohongshu.com/discovery/item/6a7012000000000022017709', brands: '텔로액트' },
    ],
  },
]

/** 주별 인게이지(발행완료 옵티팜 콘텐츠 합) — v조회·l좋아요·s저장·c댓글. 상호작용 = l+s+c */
export type WeekEng = { v: number; l: number; s: number; c: number }
/** 옵티팜 주별 매출(원)·OWM 전체 대비 비중 · 그 주 게시 수 · 인게이지.
 * posts·eng = slamworld.contents(발행완료, posted_date 월~일 주, 옵티팜) 집계 — 2026-12-01 기준 스냅샷.
 * (샤오홍슈는 조회수 미측정이라 v=0인 주가 많음 → 인게이지는 상호작용 l+s+c로 보는 게 정확) */
export type WeekRow = { week: string; sales: number; share: number; posts: number | null; eng: WeekEng }
export const OPTIPHARM_WEEKLY: WeekRow[] = [
  { week: '8/31', sales: 8_680_000, share: 1.0, posts: 0, eng: { v: 0, l: 0, s: 0, c: 0 } },
  { week: '9/7', sales: 51_590_000, share: 5.9, posts: 1, eng: { v: 0, l: 218, s: 110, c: 1 } },
  { week: '9/14', sales: 73_800_000, share: 8.3, posts: 4, eng: { v: 0, l: 3_694, s: 1_296, c: 202 } },
  { week: '9/21', sales: 80_640_000, share: 9.2, posts: 60, eng: { v: 15_145, l: 3_322, s: 1_351, c: 124 } },
  { week: '9/28', sales: 84_940_000, share: 9.0, posts: 83, eng: { v: 1_802_592, l: 9_615, s: 2_086, c: 393 } },
  { week: '10/5', sales: 81_200_000, share: 8.9, posts: 2, eng: { v: 1_655, l: 395, s: 58, c: 27 } },
  { week: '10/12', sales: 78_450_000, share: 8.5, posts: 0, eng: { v: 0, l: 0, s: 0, c: 0 } },
  { week: '10/19', sales: 81_340_000, share: 8.5, posts: 11, eng: { v: 37_486, l: 3_656, s: 1_849, c: 112 } },
  { week: '10/26', sales: 71_550_000, share: 7.6, posts: 20, eng: { v: 27_550, l: 4_622, s: 1_706, c: 199 } },
  { week: '11/2', sales: 74_180_000, share: 7.4, posts: 2, eng: { v: 1_034, l: 23, s: 2, c: 21 } },
  { week: '11/9', sales: 85_510_000, share: 7.6, posts: 6, eng: { v: 5_481, l: 244, s: 16, c: 0 } },
  { week: '11/16', sales: 62_480_000, share: 6.0, posts: 3, eng: { v: 0, l: 1_323, s: 522, c: 16 } },
  { week: '11/23', sales: 64_240_000, share: 6.1, posts: 12, eng: { v: 0, l: 266, s: 67, c: 35 } },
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

/**
 * 실제 구매 의향 댓글 (2026-12-01 전수 수집 995개 중 구매의향 선별).
 * OWM 공식 계정·인플루언서 본인 답글 제외. ko = 번역.
 * brand 는 "댓글 내용이 실제로 가리키는 단일 브랜드" 1곳만 — 한 콘텐츠에 여러 브랜드가
 * 태그돼도 그 댓글이 말하는 브랜드 페이지에만 뜨도록 단일 배정(다른 브랜드로 새지 않게).
 */
export interface IntentComment {
  group: 'bought' | 'asking' | 'spread'
  body: string
  ko?: string
  platform: '샤오홍슈' | 'IG'
  brand: string
  likes?: number
}
export const INTENT_COMMENTS: IntentComment[] = [
  // ── RXme (2026-12-01 전수 수집에서 RXme 콘텐츠 전용 댓글만) ──
  { group: 'asking', body: 'need this wrinkle duo', ko: '이 주름 듀오 갖고 싶어요', platform: 'IG', brand: 'RXme' },
  { group: 'asking', body: 'Do you know if it is available here in the US?', ko: '미국에서도 살 수 있나요?', platform: 'IG', brand: 'RXme', likes: 1 },
  { group: 'asking', body: 'I need try this duo immediately 😍 your reault soo cool 🔥', ko: '이 듀오 당장 써보고 싶어요, 결과 멋져요', platform: 'IG', brand: 'RXme', likes: 1 },
  { group: 'asking', body: 'A new cream I need to check out 😍', ko: '꼭 확인해볼 새 크림이에요', platform: 'IG', brand: 'RXme', likes: 1 },
  { group: 'asking', body: 'I need to go to Korean pharmacy soon. My must try list is growing and this is definitely on it. Wanna try this duo ❤️', ko: '한국 약국 곧 가야겠어요, 이 듀오 꼭 써볼래요', platform: 'IG', brand: 'RXme' },
  { group: 'asking', body: 'Ouuu I need to check it out!', ko: '꼭 확인해봐야겠어요', platform: 'IG', brand: 'RXme', likes: 1 },
  { group: 'bought', body: 'I love this brand so much 😍 I discovered it at pharmacies and its so so good', ko: '약국에서 알게 된 브랜드, 정말 좋아요', platform: 'IG', brand: 'RXme' },
  { group: 'bought', body: "tried this before & i'm still inlove !", ko: '써봤는데 아직도 반했어요', platform: 'IG', brand: 'RXme' },
  // ── 옵티팜 (옵티팜 콘텐츠 전용) ──
  { group: 'asking', body: 'Now I want this vit C serum! 15% strength is perfect for me 😌', ko: '이 비타민C 세럼 갖고 싶어요, 15% 농도 딱 맞아요', platform: 'IG', brand: '옵티팜', likes: 1 },
  { group: 'asking', body: 'Wow i love that they have a skincare consultation available! Super helpful 🔥', ko: '피부 상담 서비스까지 있다니 좋네요', platform: 'IG', brand: '옵티팜', likes: 1 },
  { group: 'asking', body: 'Saving my money already, i need to visit 😍', ko: '벌써 돈 모으는 중, 꼭 방문할래요', platform: 'IG', brand: '옵티팜' },
  { group: 'asking', body: 'How much did you pay for foot spa and matcha?', ko: '풋스파랑 말차 얼마 내셨어요?', platform: 'IG', brand: '옵티팜', likes: 1 },
  { group: 'asking', body: '用这个多久能有效果？想买这个试试', ko: '얼마나 써야 효과 있어요? 사서 써보고 싶어요', platform: '샤오홍슈', brand: '옵티팜' },
  { group: 'asking', body: '这一套护肤品，价格贵吗？', ko: '이 스킨케어 세트 비싼가요?', platform: '샤오홍슈', brand: '옵티팜' },
  { group: 'asking', body: '哪里买呀，多少钱', ko: '어디서 사요, 얼마예요?', platform: '샤오홍슈', brand: '옵티팜' },
  { group: 'bought', body: 'ohhhh I’m definitely going back again 😂❤️ you going to see me a lot', ko: '꼭 또 갈게요, 자주 보게 될 거예요', platform: 'IG', brand: '옵티팜' },
  { group: 'bought', body: 'Optipharm 买了！', ko: '옵티팜 샀어요!', platform: '샤오홍슈', brand: '옵티팜' },
  // ── 토코보 (토코보 콘텐츠 전용) ──
  { group: 'asking', body: '请问唇膜在哪里买？', ko: '그 립마스크 어디서 사요?', platform: '샤오홍슈', brand: '토코보' },
  { group: 'asking', body: '这些化妆品在哪里买呀？', ko: '이 화장품들 어디서 사요?', platform: '샤오홍슈', brand: '토코보' },
  { group: 'asking', body: '好几个都被种草到了好想买来试一下', ko: '여러 개 꽂혀서 사서 써보고 싶어요', platform: '샤오홍슈', brand: '토코보' },
  { group: 'bought', body: 'TOCOBO好像每家店的库存都不太一样🥲 我去的那家TOCOBO已经全部卖光了，所以没能再多买几个呜呜😭', ko: '매장마다 재고가 달라요, 제가 간 곳은 토코보가 다 팔려서 더 못 샀어요', platform: '샤오홍슈', brand: '토코보' },
  // ── 닥터리엔장 (내용상 닥터리엔장 제품 언급) ──
  { group: 'bought', body: 'Another pharmacy finds 😍 love Dr Lienjang products though', ko: '닥터리엔장 제품 정말 좋아요', platform: 'IG', brand: '닥터리엔장' },
  { group: 'bought', body: '之前买过同品牌的面膜巨巨巨补水！', ko: '같은 브랜드 마스크 샀었는데 엄청 촉촉해요', platform: '샤오홍슈', brand: '닥터리엔장' },
  { group: 'bought', body: '这个面膜我用过', ko: '이 마스크 써봤어요', platform: '샤오홍슈', brand: '닥터리엔장' },
  { group: 'asking', body: '想要，多少钱呀？', ko: '갖고 싶어요, 얼마예요?', platform: '샤오홍슈', brand: '닥터리엔장' },
  // ── 텔로액트 (탈모·두피 제품 언급) ──
  { group: 'asking', body: '美女防脱安瓶有链接吗', ko: '그 탈모 방지 앰플 링크 있나요?', platform: '샤오홍슈', brand: '텔로액트' },
  { group: 'asking', body: '店里这台黑色仪器是做头皮检测的吗？在哪家店呀', ko: '두피 검사 기계 있는 곳이 어느 지점이에요?', platform: '샤오홍슈', brand: '텔로액트' },
  { group: 'asking', body: 'А можно ли где-нибудь купить такие маски в России', ko: '이 마스크 러시아에서 살 수 있나요?', platform: 'IG', brand: '텔로액트' },
  { group: 'bought', body: 'Я видела но не купила, надо приобрести', ko: '봤는데 못 샀어요, 꼭 사야겠어요', platform: 'IG', brand: '텔로액트' },
  { group: 'spread', body: '📍OWM 부산남포점 부산 중구 광복로70 · 原来釜山也有OWM啦', ko: '부산에도 OWM이 있었네', platform: '샤오홍슈', brand: '텔로액트' },
  // ── 피더린 (피더린 제품·구매 언급) ──
  { group: 'bought', body: '我在這裡買的 OWM 江南店 🏠地址：首爾市江南區江南大路102街42 B1、1F ⏰營業時間：每日10:00~22:00 🚇新論峴站 6號出口', ko: '여기서 샀어요 — 강남점 주소·영업시간·지하철까지 공유', platform: 'IG', brand: '피더린' },
  { group: 'bought', body: '我有買一條快用完 好用', ko: '하나 사서 거의 다 썼어요, 좋아요', platform: 'IG', brand: '피더린' },
  { group: 'bought', body: '喜歡😍😍下次還買', ko: '좋아요, 다음에도 살래요', platform: 'IG', brand: '피더린' },
  { group: 'asking', body: 'Qoo10で早速チェックしてみます😆', ko: 'Qoo10에서 바로 찾아볼게요', platform: 'IG', brand: '피더린' },
  { group: 'spread', body: '📍 옵티마 웰니스 뮤지엄 약국 강남점 複製上面就可以查到了 如果沒辦法複製 可以私訊我傳給你地址！！', ko: '위 이름 복사하면 찾을 수 있어요, 안 되면 DM 주세요!', platform: 'IG', brand: '피더린', likes: 28 },
]

/** 회원사별 구매·관심 댓글(구매처문의+구매인증+제품질문) — 많았던 달 → 다음 달 매출 */
/** total = 7~11월 구매·관심 댓글 누적(구매처문의+구매인증+질문, slamworld.content_comments 2026-11-30 수집.
 *  여러 브랜드 콘텐츠는 각 브랜드에 모두 셈 → 고유 합과 다름) */
export const INTENT_MATCH: { brand: string; peak: string; next: string; after: string; ok: boolean; total: number }[] = [
  { brand: '토코보', total: 22, peak: '9월 14개', next: '10월 +42% (시장 대비 +27%p)', after: '10월 2개 → 11월 +7%', ok: true },
  { brand: '옵티팜', total: 151, peak: '8월 55개 · 9월 53개', next: '10월 +41% (+26%p)', after: '10월 35개 → 11월 −13%', ok: true },
  { brand: 'RXme', total: 75, peak: '9월 33개', next: '10월 +29% (+14%p)', after: '11월 32개로 다시 증가', ok: true },
  { brand: '텔로액트', total: 95, peak: '8월 67개', next: '9월 +62% (+45%p)', after: '10월 3개 → 11월 −32%', ok: true },
  { brand: '피더린', total: 67, peak: '8월 40개', next: '9월 +59% (+42%p)', after: '이후 성장 지속', ok: true },
  { brand: '닥터리엔장', total: 115, peak: '8월 57개', next: '9월 −4% (−21%p)', after: '예외 — 경쟁 브랜드에 밀림', ok: false },
]

/** 사례 key → 댓글·매칭 표에 쓰인 짧은 브랜드명 */
export const SHORT: Record<string, string> = {
  rxme: 'RXme',
  tocobo: '토코보',
  optipharm: '옵티팜',
  pyderin: '피더린',
  drlienjang: '닥터리엔장',
  telloact: '텔로액트',
}
