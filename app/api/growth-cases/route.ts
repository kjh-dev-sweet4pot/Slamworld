import { NextRequest, NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
import { GROWTH_CASES, INTENT_COMMENTS, INTENT_MATCH, MARKET, MONTHS, OPTIPHARM_WEEKLY, SHORT, growth, type GrowthCase, type Month } from '@/lib/growth-cases'

export const dynamic = 'force-dynamic'

/** 회원사에 내려줄 때: 매출 금액 → 전월 대비 성장률(%)만, 원가 삭제 */
function forPartner(c: GrowthCase) {
  const pct = Object.fromEntries(MONTHS.map(m => [m, growth(c.sales, m)])) as Record<Month, number | null>
  return { ...c, sales: null, salesGrowth: pct, refs: c.refs.map(r => ({ ...r, cost: 0 })) }
}

/**
 * GET /api/growth-cases — 성장 사례 데이터 (화면 번들에 숫자를 싣지 않기 위해 서버에서만 제공).
 *  full: 전 회원사 + 매출 금액
 *  partner: 자기 브랜드 1곳, 금액 없이 성장률만
 */
export async function GET(req: NextRequest) {
  const session = await sessionFromRequest(req)
  if (!session) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
  const marketGrowth = Object.fromEntries(MONTHS.map(m => [m, growth(MARKET, m)]))

  if (session.kind === 'full') {
    return NextResponse.json({
      mode: 'full',
      months: MONTHS,
      market: MARKET,
      marketGrowth,
      cases: GROWTH_CASES.map(c => ({ ...c, salesGrowth: Object.fromEntries(MONTHS.map(m => [m, growth(c.sales, m)])) })),
      intentMatch: INTENT_MATCH,
      intentComments: INTENT_COMMENTS,
      optipharmWeekly: OPTIPHARM_WEEKLY,
      short: SHORT,
    })
  }
  if (session.kind !== 'partner') return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 })

  const c = GROWTH_CASES.find(x => x.partner && x.partner === session.brand)
  if (!c) return NextResponse.json({ mode: 'partner', months: MONTHS, marketGrowth, cases: [], intentMatch: [], intentComments: [], short: SHORT })
  const name = SHORT[c.key]
  return NextResponse.json({
    mode: 'partner',
    months: MONTHS,
    marketGrowth,
    cases: [forPartner(c)],
    intentMatch: INTENT_MATCH.filter(r => r.brand === name),
    intentComments: INTENT_COMMENTS.filter(x => x.brand.split(' · ').includes(name)),
    // 옵티팜은 주별 비중(%)만 — 금액 제외
    optipharmWeekly: c.key === 'optipharm' ? OPTIPHARM_WEEKLY.map(w => ({ ...w, sales: null })) : [],
    short: SHORT,
  })
}
