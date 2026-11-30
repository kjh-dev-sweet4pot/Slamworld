'use client'

import LoginGate from '@/components/LoginGate'
import { useAccess } from '@/lib/access-context'
import { GROWTH_CASES, MARKET, MONTHS, OPTIPHARM_WEEKLY, growth, type GrowthCase, type Month } from '@/lib/growth-cases'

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

function CaseCard({ c }: { c: GrowthCase }) {
  const max = Math.max(...MONTHS.map(m => c.sales[m]))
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
          <p className="mb-2 text-[12px] font-semibold text-[#64748b]">월 매출 · 브랜드 성장률 vs 시장 성장률</p>
          <div className="space-y-2">
            {MONTHS.map((m: Month) => {
              const g = growth(c.sales, m)
              const mk = growth(MARKET, m)
              const hot = m === c.highlight
              return (
                <div key={m} className="flex items-center gap-2 text-[13px]">
                  <span className="w-8 text-[#64748b]">{mLabel(m)}</span>
                  <div className="h-5 flex-1 rounded-[4px] bg-[#f1f5f9]">
                    <div className={`h-5 rounded-[4px] ${hot ? 'bg-[#3557d6]' : 'bg-[#cbd5e1]'}`} style={{ width: `${Math.max(2, (c.sales[m] / max) * 100)}%` }} />
                  </div>
                  <span className="w-16 text-right tabular-nums font-semibold">{man(c.sales[m])}</span>
                  <span className={`w-12 text-right tabular-nums ${g !== null && mk !== null && g > mk ? 'font-bold text-emerald-700' : 'text-[#64748b]'}`}>{pct(g)}</span>
                  <span className="w-14 text-right text-[11px] tabular-nums text-[#94a3b8]">시장 {pct(mk)}</span>
                </div>
              )
            })}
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
