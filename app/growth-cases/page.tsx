'use client'

import LoginGate from '@/components/LoginGate'
import { useAccess } from '@/lib/access-context'
import { GROWTH_CASES, LAG_POINTS, MARKET, MONTHS, OPTIPHARM_WEEKLY, growth, pearson, type GrowthCase, type Month } from '@/lib/growth-cases'

const CARD = 'bg-white border border-[#f2ebdd] rounded-[6px] shadow-[0_4px_16px_rgba(30,41,59,.06)]'
const man = (v: number) => (v >= 100_000_000 ? `${(v / 100_000_000).toFixed(2)}억` : `${Math.round(v / 10_000).toLocaleString('ko-KR')}만`)
const pct = (v: number | null) => (v === null ? '–' : `${v > 0 ? '+' : ''}${v.toFixed(0)}%`)
const mLabel = (m: string) => `${Number(m.slice(5))}월`
const PF: Record<string, string> = { instagram: 'IG', xiaohongshu: '샤오홍슈', tiktok: '틱톡' }

export default function GrowthCasesPage() {
  return (
    <LoginGate>
      <Inner />
    </LoginGate>
  )
}

function Inner() {
  const { showSales } = useAccess()
  if (!showSales)
    return <main className="mx-auto max-w-3xl px-4 py-16 text-center text-[15px] text-[#64748b]">내부 전용 페이지입니다.</main>
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-[#1e293b]">
      <header>
        <p className="text-[12px] font-bold tracking-wide text-[#3557d6]">INTERNAL · 매출 기여 사례</p>
        <h1 className="text-[26px] font-extrabold leading-tight sm:text-[30px]">브랜드슬램 마케팅 → 회원사 매출 성장 사례</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#64748b]">
          OWM 리포트 「브랜드 분석」(ERP 매칭 기준 월 매출, 2026-11-30 스냅샷 · 11월은 29일까지)과 BrandSlam 콘텐츠 게시일을 맞춰 봤습니다.
          지점 개점 효과를 빼기 위해 같은 달 OWM 전체 매출 성장률과 비교합니다. 함께 움직였다는 근거이며 인과를 단정하지는 않습니다.
        </p>
      </header>

      <section className={`${CARD} p-5`}>
        <h2 className="text-[15px] font-bold">기준선 · OWM 전체 브랜드 매출</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {MONTHS.map(m => (
            <div key={m} className="rounded-[6px] bg-[#f8fafc] px-3 py-2.5">
              <p className="text-[12px] text-[#64748b]">{mLabel(m)}</p>
              <p className="text-[18px] font-extrabold">{man(MARKET[m])}</p>
              <p className="text-[12px] text-[#64748b]">전월 대비 {pct(growth(MARKET, m))}</p>
            </div>
          ))}
        </div>
      </section>

      <CorrelationSection />

      {GROWTH_CASES.map(c => (
        <CaseCard key={c.key} c={c} />
      ))}

      <section className={`${CARD} p-5`}>
        <h2 className="text-[15px] font-bold">옵티팜 주별 매출 · OWM 전체 대비 비중</h2>
        <p className="mt-1 text-[12px] text-[#64748b]">옵티팜 PB 일별 매출 합산(12개 지점). 게시 수는 그 주 옵티팜 노출 콘텐츠 게시 건수.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-[13px]">
            <thead>
              <tr className="border-b border-[#f2ebdd] text-left text-[12px] text-[#64748b]">
                <th className="py-1.5">주(월요일)</th>
                <th>매출</th>
                <th>비중</th>
                <th className="w-[40%]" />
                <th className="text-right">게시</th>
              </tr>
            </thead>
            <tbody>
              {OPTIPHARM_WEEKLY.map(w => (
                <tr key={w.week} className="border-b border-[#f8f4ec]">
                  <td className="py-1.5">{w.week}~</td>
                  <td className="tabular-nums">{man(w.sales)}</td>
                  <td className="tabular-nums font-semibold">{w.share.toFixed(1)}%</td>
                  <td>
                    <div className="h-2 rounded-full bg-[#3557d6]" style={{ width: `${(w.share / 10) * 100}%` }} />
                  </td>
                  <td className={`text-right tabular-nums ${w.posts && w.posts > 20 ? 'font-bold text-[#3557d6]' : ''}`}>{w.posts ?? '·'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-[11px] text-[#94a3b8]">
        제외: 닥터리엔장·리포데이(노출 많았으나 매출 감소/정체), 나인위시스·가쉬·텐더가든(매장 매출 규모가 작음). 숫자 수정은 lib/growth-cases.ts.
      </p>
    </main>
  )
}

const BRAND_COLOR: Record<string, string> = {
  RXme: '#3557d6',
  토코보: '#0e9f6e',
  트러블레스: '#7c3aed',
  옵티팜: '#ea580c',
  닥터리엔장: '#dc2626',
  리포데이: '#64748b',
  헤브블루: '#0891b2',
}

/** 콘텐츠 조회수(그 달) ↔ 다음 달 초과 성장률 산점도 */
function CorrelationSection() {
  const W = 560
  const H = 300
  const pad = { l: 44, r: 16, t: 16, b: 36 }
  const maxX = 3_200_000
  const minY = -35
  const maxY = 30
  const x = (v: number) => pad.l + (v / maxX) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + ((maxY - v) / (maxY - minY)) * (H - pad.t - pad.b)
  const rAll = pearson(LAG_POINTS)
  const rEx = pearson(LAG_POINTS.filter(p => p.brand !== '닥터리엔장'))
  const brands = [...new Set(LAG_POINTS.map(p => p.brand))]
  return (
    <section className={`${CARD} p-5`}>
      <h2 className="text-[15px] font-bold">콘텐츠 ↔ 매출 상관관계</h2>
      <p className="mt-1 text-[12px] leading-relaxed text-[#64748b]">
        점 하나 = 회원사 한 곳의 한 달. 가로 = 그 달 우리 콘텐츠 조회수 합, 세로 = <b>다음 달</b> 매출 성장률에서 같은 달 OWM 전체 성장률을 뺀 값(%p).
        0 위면 시장보다 빨리 성장.
      </p>
      <div className="mt-3 grid gap-4 md:grid-cols-[1fr_220px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="콘텐츠 조회수와 다음 달 초과 성장률 산점도">
          {[-30, -20, -10, 0, 10, 20, 30].map(v => (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke={v === 0 ? '#64748b' : '#e2e8f0'} strokeDasharray={v === 0 ? '4 3' : undefined} />
              <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{v > 0 ? `+${v}` : v}</text>
            </g>
          ))}
          {[0, 1_000_000, 2_000_000, 3_000_000].map(v => (
            <text key={v} x={x(v)} y={H - pad.b + 16} textAnchor="middle" fontSize="10" fill="#94a3b8">{v / 10_000}만</text>
          ))}
          <text x={(W + pad.l) / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="#64748b">그 달 콘텐츠 조회수</text>
          {LAG_POINTS.map(p => (
            <g key={p.brand + p.period}>
              <circle cx={x(p.views)} cy={y(p.excess)} r="6" fill={BRAND_COLOR[p.brand]} fillOpacity="0.85">
                <title>{`${p.brand} ${p.period} · 조회 ${p.views.toLocaleString('ko-KR')} · 다음 달 ${p.excess > 0 ? '+' : ''}${p.excess}%p`}</title>
              </circle>
              {p.views > 0 && (Math.abs(p.excess) >= 20 || p.views > 1_000_000) ? (
                <text
                  x={x(p.views) > W - 130 ? x(p.views) - 8 : x(p.views) + 8}
                  y={y(p.excess) + 4}
                  textAnchor={x(p.views) > W - 130 ? 'end' : 'start'}
                  fontSize="10"
                  fill="#334155"
                >{`${p.brand} ${p.period}`}</text>
              ) : null}
            </g>
          ))}
        </svg>
        <div className="space-y-3 text-[13px]">
          <div className="rounded-[6px] bg-[#f8fafc] p-3">
            <p className="text-[12px] text-[#64748b]">상관계수 r (7개사 · 20개 점)</p>
            <p className="text-[22px] font-extrabold">{rAll.toFixed(2)}</p>
            <p className="text-[12px] text-[#64748b]">닥터리엔장 제외 시 <b className="text-[#1e293b]">{rEx.toFixed(2)}</b></p>
          </div>
          <ul className="space-y-1">
            {brands.map(b => (
              <li key={b} className="flex items-center gap-2">
                <i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: BRAND_COLOR[b] }} />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-4 text-[13px] leading-relaxed">
        <li>콘텐츠 조회가 많았던 다음 달, RXme(+14%p)·토코보(+27%p)·옵티팜(+26%p)은 시장보다 크게 성장.</li>
        <li>콘텐츠가 거의 없던 달 다음엔 대부분 시장보다 느림(리포데이·헤브블루 −13~−31%p).</li>
        <li>예외: 닥터리엔장은 조회 170~270만에도 다음 달 −21~−27%p — 경쟁 브랜드(피더린 +97~126%) 급성장 영향으로 보임.</li>
        <li>점이 20개뿐이고 월 단위라 약~중간 정도의 양(+)의 관계(r {rAll.toFixed(2)}, 닥터리엔장 제외 {rEx.toFixed(2)})로만 말할 수 있음 — 인과 증명은 아님.</li>
      </ul>
    </section>
  )
}

/** 월별로 브랜드·시장 성장률 막대 2개를 나란히 (0% 기준선, 음수는 아래로) */
function GrowthBars({ c }: { c: GrowthCase }) {
  const rows = MONTHS.slice(1).map((m: Month) => ({ m, b: growth(c.sales, m), k: growth(MARKET, m) }))
  // 입점 첫 달(옵티팜 9월처럼 수백 배)은 막대 대신 「신규」 표시
  const cap = (v: number | null) => (v === null || Math.abs(v) > 200 ? null : v)
  const vals = rows.flatMap(r => [cap(r.b), cap(r.k)]).filter((v): v is number => v !== null)
  const top = Math.max(10, ...vals)
  const bot = Math.min(0, ...vals)
  const H = 150
  const y = (v: number) => ((top - v) / (top - bot)) * H
  const zero = y(0)
  const bar = (v: number | null, color: string, bold: boolean) => {
    const cv = cap(v)
    if (cv === null)
      return (
        <div className="flex w-9 flex-col items-center justify-end" style={{ height: zero }}>
          <span className="text-[11px] font-bold text-amber-700">{v === null ? '–' : '신규'}</span>
        </div>
      )
    const h = Math.max(2, Math.abs(y(cv) - zero))
    return (
      <div className="relative w-9" style={{ height: H }}>
        <div className={`absolute left-0 right-0 rounded-[3px] ${color}`} style={cv >= 0 ? { top: zero - h, height: h } : { top: zero, height: h }} />
        <span
          className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] tabular-nums ${bold ? 'font-bold text-[#1e293b]' : 'text-[#64748b]'}`}
          style={cv >= 0 ? { top: zero - h - 16 } : { top: zero + h + 2 }}
        >
          {pct(cv)}
        </span>
      </div>
    )
  }
  return (
    <div className="relative rounded-[6px] bg-[#f8fafc] px-3 pt-6 pb-2">
      <div className="absolute left-3 right-3 border-t border-dashed border-[#94a3b8]" style={{ top: 24 + zero }} />
      <div className="flex items-start justify-around">
        {rows.map(r => {
          const win = r.b !== null && r.k !== null && cap(r.b) !== null && r.b > r.k
          return (
            <div key={r.m} className="flex flex-col items-center">
              <div className="flex items-start gap-1">
                {bar(r.b, r.m === c.highlight ? 'bg-[#3557d6]' : 'bg-[#93a8ec]', true)}
                {bar(r.k, 'bg-[#cbd5e1]', false)}
              </div>
              <span className={`mt-5 text-[12px] ${win ? 'font-bold text-emerald-700' : 'text-[#64748b]'}`}>
                {mLabel(r.m)}
                {win ? ' ▲' : ''}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CaseCard({ c }: { c: GrowthCase }) {
  return (
    <section className={`${CARD} p-5`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[20px] font-extrabold">{c.brand}</h2>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${c.launchEffect ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
          입점 {c.entered.replace('-', '.')} · {c.launchEffect ? '입점 초기 효과 포함' : '입점 효과 아님'}
        </span>
      </div>
      <p className="mt-1 text-[15px] font-semibold text-[#3557d6]">{c.headline}</p>

      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[12px] font-semibold text-[#64748b]">전월 대비 성장률 · 브랜드 vs 시장</p>
            <span className="flex gap-3 text-[11px] text-[#64748b]">
              <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#3557d6]" />{c.brand.split(' ')[0]}</span>
              <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#cbd5e1]" />OWM 전체</span>
            </span>
          </div>
          <GrowthBars c={c} />
          <div className="mt-2 flex justify-around text-[11px] tabular-nums text-[#64748b]">
            {MONTHS.slice(1).map(m => (
              <span key={m}>{mLabel(m)} {man(c.sales[m])}</span>
            ))}
          </div>
          <ul className="mt-3 list-disc space-y-1 pl-4 text-[13px] leading-relaxed">
            {c.points.map(p => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-2 text-[12px] font-semibold text-[#64748b]">대표 레퍼런스</p>
          <div className="space-y-2">
            {c.refs.map(r => (
              <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="block rounded-[6px] border border-[#f2ebdd] px-3 py-2 hover:border-[#3557d6]">
                <div className="flex items-baseline justify-between gap-2 text-[13px]">
                  <span className="truncate font-semibold">
                    {r.handle} <span className="font-normal text-[#94a3b8]">· {PF[r.platform]} · {r.date.slice(5).replace('-', '/')}</span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">{r.views.toLocaleString('ko-KR')}회</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#64748b]">
                  {r.saves ? `저장 ${r.saves.toLocaleString('ko-KR')} · ` : ''}
                  {r.shares ? `공유 ${r.shares.toLocaleString('ko-KR')} · ` : ''}원가 {man(r.cost)}원 · {r.brands}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
