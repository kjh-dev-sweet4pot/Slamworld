import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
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

/** GET /api/owm-campaign/xlsx?store=지점 — 지점별 배정 제품 + 배정 인플루언서 엑셀. 계정별 보기 규칙(원가 숨김 등)은 화면과 같다 */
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

  // 1) 지점별 배정 제품
  const today = new Date().toISOString().slice(0, 10)
  const scope = only ?? '전체 지점'
  const title = (t: string, n: number): Row[] => [[c(t, TITLE)], [c(`${scope} · ${today} 기준 · BrandSlam`, SUB)], Array(n).fill('')]
  const pr: Row[] = [...title('12월 OWM 캠페인 · 지점별 배정 제품', 6), ['지점', '브랜드', '제품', '공식 링크', '배정 인원', '배정 인플루언서'].map(h => c(h, H))]
  for (const s of stores) {
    const m = new Map<string, { brand: string; product: string; url: string | null; names: string[] }>()
    for (const p of s.people) for (const b of p.brands) for (const x of byBrand.get(b.toLowerCase()) ?? [null]) {
      const k = x?.id ?? `${b}-?`
      const e = m.get(k) ?? { brand: b, product: x?.product ?? '제품 확인 필요', url: x?.url ?? null, names: [] }
      e.names.push(p.name)
      m.set(k, e)
    }
    zebra = !zebra
    for (const e of [...m.values()].sort((a, b) => b.names.length - a.names.length)) {
      pr.push([c(s.name, STORE()), c(e.brand, BRAND()), c(e.product), c(e.url ? '공식몰 ↗' : '-', e.url ? LINK() : C(), e.url ?? undefined), c(`${e.names.length}명`, C()), c(e.names.join(' · '))])
    }
  }

  // 2) 배정 인플루언서
  const cost = false // 인플루언서 시트엔 콘텐츠 원가를 넣지 않음 (2026-12-04 고구)
  const head = ['지점', '구분', '인플루언서', '권역', '플랫폼', '팔로워', '진행 상태', '상태 메모', '배정 브랜드', '배정 제품', '12월 예상 조회수', ...(cost ? ['콘텐츠 원가(원)'] : []), '프로필 링크', '콘텐츠 형식']
  const ir: Row[] = [...title('12월 OWM 캠페인 · 배정 인플루언서', head.length), head.map(h => c(h, H))]
  for (const s of stores) {
    zebra = !zebra
    for (const p of s.people) {
    const prods = p.brands.flatMap(b => (byBrand.get(b.toLowerCase()) ?? []).map(x => `${b} ${x.product}`))
    ir.push([
      c(s.name, STORE()), c(p.tier, C()), c(p.name, BRAND()), c(p.region, C()), c(PLAT[p.platform] ?? p.platform, C()), c(p.followers || '', N()), c(STATUS[p.status] ?? p.status, C()), c(p.statusRaw),
      c(p.brands.join(' · ')), c(prods.join('\n')), c(p.est || '', N()), ...(cost ? [c(p.cost ?? '', N())] : []), c(p.url ? '프로필 ↗' : '-', p.url ? LINK() : C(), p.url), c(p.format),
    ])
    }
  }

  const xlsx = styledXlsx([
    { name: '지점별 배정 제품', rows: pr, widths: [15, 14, 46, 12, 11, 70], freezeRow: 4, autoFilterRow: 4, merges: ['A1:F1', 'A2:F2'], heights: { 0: 30, 1: 18, 3: 26 }, hideGrid: true, tabColor: BLUE, landscape: true, fitWidth: true },
    { name: '배정 인플루언서', rows: ir, widths: [15, 12, 28, 8, 11, 11, 14, 24, 30, 52, 16, ...(cost ? [16] : []), 12, 56], freezeRow: 4, autoFilterRow: 4, merges: [`A1:${String.fromCharCode(64 + head.length)}1`, `A2:${String.fromCharCode(64 + head.length)}2`], heights: { 0: 30, 1: 18, 3: 26 }, hideGrid: true, tabColor: '1A1D2E', landscape: true, fitWidth: true },
  ])
  const file = `OWM_12월캠페인_${only ?? '전체지점'}_${new Date().toISOString().slice(0, 10)}.xlsx`
  return new NextResponse(Buffer.from(xlsx), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file)}`,
    },
  })
}
