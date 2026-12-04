import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
import { OWM_CAMPAIGN_ASOF, OWM_CAMPAIGN_STORES } from '@/lib/owm-campaign-data'
import { viewFor } from '@/lib/owm-campaign'
import { loadCampaignFromDb } from '@/lib/owm-campaign-db'
import { styledXlsx, type Cell, type Row, type Style } from '@/lib/xlsx-styled'

export const dynamic = 'force-dynamic'

const STATUS: Record<string, string> = { fixed: '확정 · 촬영 예정', schedule: '일정 조율', nego: '협상 중', contact: '컨택 중', recruit: '모집 중' }
const PLAT: Record<string, string> = { RED: '샤오홍슈', TikTok: '틱톡', Instagram: '인스타그램', Douyin: '도우인' }
const H: Style = { font: { b: true, color: 'FFFFFF' }, fill: '3557D6', border: 'thin', h: 'center', v: 'center', wrap: true }
const B: Style = { border: 'thin', v: 'top', wrap: true }
const N: Style = { ...B, numFmt: '#,##0', h: 'right' }
const c = (v: string | number | null | undefined, s: Style = B, href?: string): Cell => ({ v: v ?? '', s, href: href || undefined })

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
  const pr: Row[] = [['지점', '브랜드', '제품', '공식 링크', '배정 인원', '배정 인플루언서'].map(h => c(h, H))]
  for (const s of stores) {
    const m = new Map<string, { brand: string; product: string; url: string | null; names: string[] }>()
    for (const p of s.people) for (const b of p.brands) for (const x of byBrand.get(b.toLowerCase()) ?? [null]) {
      const k = x?.id ?? `${b}-?`
      const e = m.get(k) ?? { brand: b, product: x?.product ?? '제품 확인 필요', url: x?.url ?? null, names: [] }
      e.names.push(p.name)
      m.set(k, e)
    }
    for (const e of [...m.values()].sort((a, b) => b.names.length - a.names.length)) {
      pr.push([c(s.name), c(e.brand), c(e.product), c(e.url ? '열기' : '', B, e.url ?? undefined), c(e.names.length, N), c(e.names.join(', '))])
    }
  }

  // 2) 배정 인플루언서
  const cost = view.showCost
  const head = ['지점', '구분', '인플루언서', '권역', '플랫폼', '팔로워', '진행 상태', '상태 메모', '배정 브랜드', '배정 제품', '12월 예상 조회수', ...(cost ? ['콘텐츠 원가(원)'] : []), '프로필 링크', '콘텐츠 형식']
  const ir: Row[] = [head.map(h => c(h, H))]
  for (const s of stores) for (const p of s.people) {
    const prods = p.brands.flatMap(b => (byBrand.get(b.toLowerCase()) ?? []).map(x => `${b} ${x.product}`))
    ir.push([
      c(s.name), c(p.tier), c(p.name), c(p.region), c(PLAT[p.platform] ?? p.platform), c(p.followers || '', N), c(STATUS[p.status] ?? p.status), c(p.statusRaw),
      c(p.brands.join(', ')), c(prods.join('\n')), c(p.est || '', N), ...(cost ? [c(p.cost ?? '', N)] : []), c(p.url ? '열기' : '', B, p.url), c(p.format),
    ])
  }

  const xlsx = styledXlsx([
    { name: '지점별 배정 제품', rows: pr, widths: [14, 12, 40, 10, 10, 60], freezeRow: 1, autoFilterRow: 1 },
    { name: '배정 인플루언서', rows: ir, widths: [14, 12, 26, 8, 10, 10, 14, 22, 26, 48, 14, ...(cost ? [14] : []), 10, 50], freezeRow: 1, autoFilterRow: 1 },
  ])
  const file = `OWM_12월캠페인_${only ?? '전체지점'}_${new Date().toISOString().slice(0, 10)}.xlsx`
  return new NextResponse(Buffer.from(xlsx), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file)}`,
    },
  })
}
