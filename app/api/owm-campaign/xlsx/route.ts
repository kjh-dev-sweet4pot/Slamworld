import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
import { pickCat } from '@/lib/owm-campaign'
import { OWM_CAMPAIGN_ASOF, OWM_CAMPAIGN_STORES } from '@/lib/owm-campaign-data'
import { viewFor } from '@/lib/owm-campaign'
import { loadCampaignFromDb } from '@/lib/owm-campaign-db'
import { styledXlsx, type Cell, type Row, type Style } from '@/lib/xlsx-styled'

export const dynamic = 'force-dynamic'

const STATUS: Record<string, string> = { fixed: '확정 · 촬영 예정', schedule: '일정 조율', nego: '협상 중', contact: '컨택 중', recruit: '모집 중' }
const PLAT: Record<string, string> = { RED: '샤오홍슈', TikTok: '틱톡', Instagram: '인스타그램', Douyin: '도우인' }
const INK = '1A1D2E', MUTED = '6B6558', ZEBRA = 'FAF8F3', BLUE = '3557D6'
const BOX = { left: 'hair', right: 'hair', top: 'hair', bottom: 'thin', color: 'E7DFCF' } as const
const TITLE: Style = { font: { b: true, sz: 16, color: INK }, v: 'center' }
const SUB: Style = { font: { sz: 10, color: MUTED }, v: 'center' }
const H: Style = { font: { b: true, sz: 10, color: 'FFFFFF' }, fill: '1A1D2E', border: BOX, h: 'center', v: 'center', wrap: true }
const base = (z: boolean): Style => ({ font: { sz: 10, color: INK }, border: BOX, v: 'center', wrap: true, ...(z ? { fill: ZEBRA } : {}) })
let zebra = false
const B = (): Style => base(zebra)
const N = (): Style => ({ ...base(zebra), numFmt: '#,##0', h: 'right' })
const C = (): Style => ({ ...base(zebra), h: 'center' })
const STORE = (): Style => ({ ...base(zebra), font: { sz: 10, b: true, color: INK } })
const LINK = (): Style => ({ ...base(zebra), h: 'center', font: { sz: 10, u: true, color: BLUE } })
const BRAND = (): Style => ({ ...base(zebra), font: { sz: 10, b: true, color: INK } })
const c = (v: string | number | null | undefined, s: Style = B(), href?: string): Cell => ({ v: v ?? '', s, href: href || undefined })

/** GET /api/owm-campaign/xlsx?store=지점 — 첫 시트 전체 제품 목록 + 지점마다 인플루언서 리스트 시트. 계정별 보기 규칙(원가 숨김 등)은 화면과 같다 */
export async function GET(req: Request) {
  const session = await sessionFromRequest(req)
  if (!session) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
  const db = await loadCampaignFromDb()
  const view = viewFor(session, db?.stores ?? OWM_CAMPAIGN_STORES, db?.asof || OWM_CAMPAIGN_ASOF)
  // 검수 전 제품 링크는 내부 계정에만 (화면과 같음)
  const catalog = (db?.catalog ?? []).map(x => (session.kind === 'full' || x.verified ? x : { ...x, url: null }))
  const only = new URL(req.url).searchParams.get('store')
  const stores = only ? view.stores.filter(s => s.name === only) : view.stores
  const byBrand = new Map<string, typeof catalog>()
  for (const x of catalog) byBrand.set(x.brand.toLowerCase(), [...(byBrand.get(x.brand.toLowerCase()) ?? []), x])

  const today = new Date().toISOString().slice(0, 10)
  const scope = only ?? '전체 지점'
  const title = (t: string, n: number): Row[] => [[c(t, TITLE)], [c(`${scope} · ${today} 기준 · BrandSlam`, SUB)], Array(n).fill('')]
  const col = (n: number) => String.fromCharCode(64 + n)
  const sheetOpts = (n: number) => ({ freezeRow: 4, autoFilterRow: 4, merges: [`A1:${col(n)}1`, `A2:${col(n)}2`], heights: { 0: 30, 1: 18, 3: 26 }, hideGrid: true, landscape: true, fitWidth: true })

  // 1) 전체 제품 목록 — 제품 한 줄, 배정 지점·인원 합산
  const m = new Map<string, { brand: string; product: string; url: string | null; stores: Set<string>; names: string[] }>()
  for (const s of stores) for (const p of s.people) for (const b of p.prodBrands ?? p.brands) for (const x of (() => { const cs = pickCat(byBrand.get(b.toLowerCase()), p.products, b); return cs.length ? cs : [null] })()) {
    const k = x?.id ?? `${b}-?`
    const e = m.get(k) ?? { brand: b, product: x?.product ?? '제품 확인 필요', url: x?.url ?? null, stores: new Set(), names: [] }
    e.stores.add(s.name)
    e.names.push(p.name)
    m.set(k, e)
  }
  const ph = ['브랜드', '제품', '공식 링크', '배정 인원', '배정 지점']
  const pr: Row[] = [...title(only ? `12월 OWM ${only}점 캠페인 · 배정 제품 목록` : '12월 OWM 캠페인 · 전체 제품 목록', ph.length), ph.map(h => c(h, H))]
  zebra = false
  for (const e of [...m.values()].sort((a, b) => b.names.length - a.names.length)) {
    zebra = !zebra
    pr.push([c(e.brand, BRAND()), c(e.product), c(e.url ? '공식몰 ↗' : '-', e.url ? LINK() : C(), e.url ?? undefined), c(`${e.names.length}명`, C()), c(`[${e.stores.size}개 지점] ${[...e.stores].join(' · ')}`)])
  }

  // 2) 지점별 인플루언서 리스트 — 지점마다 한 시트
  const head = ['구분', '인플루언서', '권역', '플랫폼', '팔로워', '진행 상태', '상태 메모', '배정 브랜드', '배정 제품', '12월 예상 조회수', '프로필 링크', '콘텐츠 형식', '가이드라인·필수 장면']
  const storeSheets = stores.map(s => {
    const ir: Row[] = [...title(`12월 OWM ${s.name}점 캠페인 · 인플루언서 리스트`, head.length), head.map(h => c(h, H))]
    zebra = false
    for (const p of s.people) {
      zebra = !zebra
      const prods = (p.prodBrands ?? p.brands).flatMap(b => { const cs = pickCat(byBrand.get(b.toLowerCase()), p.products, b); const seg = (p.products ?? '').split(/\s*·\s*/).find(x => x.toLowerCase().startsWith(b.toLowerCase())); return cs.length ? cs.map(x => `${b} ${x.product}`) : seg ? [seg] : [] })
      ir.push([
        c(p.tier, C()), c(p.name, BRAND()), c(p.region, C()), c(PLAT[p.platform] ?? p.platform, C()), c(p.followers || '', N()), c(STATUS[p.status] ?? p.status, C()), c(p.statusRaw),
        c((p.prodBrands ?? p.brands).join(' · ')), c(prods.join('\n')), c(p.est || '', N()), c(p.url ? '프로필 ↗' : '-', p.url ? LINK() : C(), p.url), c(p.format), c(p.guideline ?? ''),
      ])
    }
    // 엑셀 시트 이름: 31자, []:*?/\ 금지
    return { name: s.name.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31), rows: ir, widths: [12, 28, 8, 11, 11, 14, 24, 30, 52, 16, 12, 50, 60], tabColor: INK, ...sheetOpts(head.length) }
  })

  const xlsx = styledXlsx([
    { name: only ? `${only} 제품 목록`.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31) : '전체 제품 목록', rows: pr, widths: [14, 52, 12, 11, 60], tabColor: BLUE, ...sheetOpts(ph.length) },
    ...storeSheets,
  ])
  const file = `OWM_12월캠페인_${only ?? '전체지점'}_${new Date().toISOString().slice(0, 10)}.xlsx`
  return new NextResponse(Buffer.from(xlsx), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file)}`,
    },
  })
}
