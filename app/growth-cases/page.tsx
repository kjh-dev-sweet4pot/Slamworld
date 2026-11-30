'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import LoginGate from '@/components/LoginGate'
import { useAccess } from '@/lib/access-context'
import { GROWTH_CASES, INTENT_COMMENTS, INTENT_MATCH, MARKET, MONTHS, OPTIPHARM_WEEKLY, growth, type GrowthCase, type Month } from '@/lib/growth-cases'

const CARD = 'bg-white border border-[#f2ebdd] rounded-[6px] shadow-[0_4px_16px_rgba(30,41,59,.06)]'
const man = (v: number) => (v >= 100_000_000 ? `${(v / 100_000_000).toFixed(2)}억` : `${Math.round(v / 10_000).toLocaleString('ko-KR')}만`)
const pct = (v: number | null) => (v === null ? '–' : `${v > 0 ? '+' : ''}${v.toFixed(0)}%`)
/** 12,345 → 1.2만, 2,445,041 → 245만 */
const short = (v: number) => (v >= 10_000 ? `${(v / 10_000).toFixed(v >= 1_000_000 ? 0 : 1).replace(/\.0$/, '')}만` : v.toLocaleString('ko-KR'))
const mLabel = (m: string) => `${Number(m.slice(5))}월`
const PF: Record<string, string> = { instagram: 'IG', xiaohongshu: '샤오홍슈', tiktok: '틱톡' }

export default function GrowthCasesPage() {
  return (
    <LoginGate>
      <Inner />
    </LoginGate>
  )
}

/** 레퍼런스 링크 → 저장된 원본 영상 signed URL */
const VideoCtx = createContext<Record<string, string>>({})

function Inner() {
  const { showSales } = useAccess()
  const [videos, setVideos] = useState<Record<string, string>>({})
  useEffect(() => {
    if (!showSales) return
    fetch('/api/growth-cases/videos')
      .then(r => r.json())
      .then(d => setVideos(d.videos ?? {}))
      .catch(() => {})
  }, [showSales])
  if (!showSales)
    return <main className="mx-auto max-w-3xl px-4 py-16 text-center text-[15px] text-[#64748b]">내부 전용 페이지입니다.</main>
  return (
    <VideoCtx.Provider value={videos}>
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
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {MONTHS.map(m => (
            <div key={m} className="rounded-[6px] bg-[#f8fafc] px-3 py-2.5">
              <p className="text-[12px] text-[#64748b]">{mLabel(m)}</p>
              <p className="text-[18px] font-extrabold">{man(MARKET[m])}</p>
              <p className="text-[12px] text-[#64748b]">전월 대비 {pct(growth(MARKET, m))}</p>
            </div>
          ))}
        </div>
      </section>

      <PostsVsSalesSection />

      <IntentSection />

      <h2 className="pt-2 text-[18px] font-extrabold">A · 매출 전환 근거가 강한 브랜드</h2>
      {GROWTH_CASES.filter(c => c.tier === 'A').map(c => (
        <CaseCard key={c.key} c={c} />
      ))}
      <h2 className="pt-2 text-[18px] font-extrabold">B · 성장의 계기를 만든 브랜드</h2>
      {GROWTH_CASES.filter(c => c.tier === 'B').map(c => (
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
        제외: 리포데이·헤브블루·트러블레스·옵티마(콘텐츠 후 매출 정체/감소), 나인위시스·라보타치·텐더가든·스킨스탠다드(매출 규모가 작거나 11월 첫 게시라 판단 불가). 숫자 수정은 lib/growth-cases.ts.
      </p>
    </main>
    </VideoCtx.Provider>
  )
}

/** 브랜드별: 월 콘텐츠 게시 수(막대) + 월 매출(꺾은선) 한 그래프 */
function PostsVsSales({ c }: { c: GrowthCase }) {
  const W = 300
  const H = 200
  const pad = { l: 8, r: 8, t: 22, b: 56 }
  // 막대 = 그 달 콘텐츠 조회수
  const vOf = (m: Month) => c.eng[m]?.v ?? 0
  const maxP = Math.max(1, ...MONTHS.map(vOf))
  const maxS = Math.max(...MONTHS.map(m => c.sales[m]))
  const cw = (W - pad.l - pad.r) / MONTHS.length
  const cx = (i: number) => pad.l + cw * i + cw / 2
  const ph = (v: number) => (v / maxP) * (H - pad.t - pad.b) * 0.9
  const sy = (v: number) => pad.t + (1 - v / maxS) * (H - pad.t - pad.b) * 0.9
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${c.brand} 콘텐츠 게시 수와 매출`}>
      {MONTHS.map((m, i) => (
        <g key={m}>
          <rect x={cx(i) - 16} y={H - pad.b - ph(vOf(m))} width="32" height={Math.max(1, ph(vOf(m)))} rx="3" fill="#fbbf24" fillOpacity="0.75" />
          {/* 막대 안쪽 아래에 건수 — 매출 선 라벨과 안 겹치게. 막대가 낮으면 위에 */}
          {ph(vOf(m)) > 18 ? (
            <text x={cx(i)} y={H - pad.b - 6} textAnchor="middle" fontSize="10" fill="#78350f" fontWeight="700">▶{short(vOf(m))}</text>
          ) : (
            <text x={cx(i)} y={H - pad.b - ph(vOf(m)) - 4} textAnchor="middle" fontSize="10" fill="#92400e" fontWeight="700">{vOf(m) ? `▶${short(vOf(m))}` : '–'}</text>
          )}
          <text x={cx(i)} y={H - pad.b + 15} textAnchor="middle" fontSize="11" fill="#64748b">{mLabel(m)}</text>
          {c.eng[m] ? (
            <g>
              <title>{`${mLabel(m)} · 조회 ${c.eng[m]!.v.toLocaleString('ko-KR')} · 좋아요 ${c.eng[m]!.l.toLocaleString('ko-KR')} · 저장 ${c.eng[m]!.s.toLocaleString('ko-KR')} · 공유 ${c.eng[m]!.sh.toLocaleString('ko-KR')} · 댓글 ${c.eng[m]!.c.toLocaleString('ko-KR')}`}</title>
              <text x={cx(i)} y={H - pad.b + 30} textAnchor="middle" fontSize="10.5" fill="#475569">{c.posts[m]}건</text>
              <text x={cx(i)} y={H - pad.b + 43} textAnchor="middle" fontSize="10.5" fill="#b45309">♥ {short(c.eng[m]!.l + c.eng[m]!.s + c.eng[m]!.sh + c.eng[m]!.c)}</text>
            </g>
          ) : null}
        </g>
      ))}
      <polyline points={MONTHS.map((m, i) => `${cx(i)},${sy(c.sales[m])}`).join(' ')} fill="none" stroke="#3557d6" strokeWidth="2.5" />
      {MONTHS.map((m, i) => (
        <g key={m + 's'}>
          <circle cx={cx(i)} cy={sy(c.sales[m])} r="4" fill="#3557d6" />
          <text x={cx(i)} y={sy(c.sales[m]) - 8} textAnchor="middle" fontSize="10" fill="#1e3a8a" fontWeight="700" stroke="#fff" strokeWidth="3" paintOrder="stroke">{man(c.sales[m])}</text>
        </g>
      ))}
    </svg>
  )
}

/** 4개 사례를 한눈에: 콘텐츠를 많이 올린 달 → 매출 선이 올라가는지 */
function PostsVsSalesSection() {
  return (
    <section className={`${CARD} p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold">콘텐츠 조회수 vs 매출</h2>
        <span className="flex gap-3 text-[11px] text-[#64748b]">
          <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#fbbf24]" />우리 콘텐츠 조회수</span>
          <span className="flex items-center gap-1"><i className="inline-block h-0.5 w-4 bg-[#3557d6]" />OWM 월 매출</span>
          <span className="text-[#b45309]">건 = 게시 수 · ♥ 인게이지(좋아요+저장+공유+댓글) — 숫자에 마우스를 올리면 내역</span>
        </span>
      </div>
      <p className="mt-1 text-[12px] text-[#64748b]">노란 막대(그 달 콘텐츠 조회수)가 높은 달 다음 달에 파란 매출 선이 올라가는지 보세요. 아래 숫자는 게시 건수와 인게이지.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {GROWTH_CASES.map(c => {
          return (
            <div key={c.key} className="rounded-[6px] border border-[#f2ebdd] p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-1">
                <p className="text-[14px] font-bold">
                  <span className={`mr-1 rounded px-1 text-[10px] ${c.tier === 'A' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'}`}>{c.tier}</span>
                  {c.brand}
                </p>
                <p className="text-[12px] font-semibold text-[#334155]">{c.summary}</p>
              </div>
              <PostsVsSales c={c} />
            </div>
          )
        })}
      </div>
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
          <span className="text-[11px] font-bold text-amber-700">{v === null ? '–' : v > 200 ? `${pct(v)}↑` : '신규'}</span>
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
              <RefCard key={r.url} r={r} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/** 레퍼런스 카드 — 저장된 원본이 있으면 카드 안에서 바로 재생, 없으면 원 게시물 링크 */
function RefCard({ r }: { r: GrowthCase['refs'][number] }) {
  const video = useContext(VideoCtx)[r.url]
  const [play, setPlay] = useState(false)
  const head = (
    <>
      <div className="flex items-baseline justify-between gap-2 text-[13px]">
        <span className="truncate font-semibold">
          {r.handle} <span className="font-normal text-[#94a3b8]">· {PF[r.platform]} · {r.date.slice(5).replace('-', '/')}</span>
        </span>
        <span className="shrink-0 font-bold tabular-nums">{r.views.toLocaleString('ko-KR')}회</span>
      </div>
      <p className="mt-0.5 text-[11px] text-[#64748b]">
        {r.saves ? `저장 ${r.saves.toLocaleString('ko-KR')} · ` : ''}
        {r.shares ? `공유 ${r.shares.toLocaleString('ko-KR')} · ` : ''}{r.brands}
      </p>
    </>
  )
  if (!video)
    return (
      <a href={r.url} target="_blank" rel="noreferrer" className="block rounded-[6px] border border-[#f2ebdd] px-3 py-2 hover:border-[#3557d6]">
        {head}
      </a>
    )
  return (
    <div className="rounded-[6px] border border-[#f2ebdd] px-3 py-2">
      {head}
      <div className="mt-2 flex items-center gap-3 text-[12px]">
        <button type="button" onClick={() => setPlay(v => !v)} className="rounded-[6px] bg-[#3557d6] px-2.5 py-1 font-semibold text-white">
          {play ? '닫기' : '▶ 원본 재생'}
        </button>
        <a href={r.url} target="_blank" rel="noreferrer" className="text-[#64748b] hover:underline">
          원 게시물 ↗
        </a>
      </div>
      {play ? <video src={video} controls autoPlay playsInline className="mt-2 max-h-[420px] w-full rounded-[6px] bg-black" /> : null}
    </div>
  )
}

const GROUPS: { key: 'bought' | 'asking' | 'spread'; title: string }[] = [
  { key: 'bought', title: '실제로 사거나 매장에 다녀온 사람' },
  { key: 'asking', title: '가격·구매처를 묻는 사람 (구매 직전)' },
  { key: 'spread', title: '다른 사람 구매를 끌어온 댓글' },
]

/** 댓글 분석: 구매 의향 댓글 ↔ 다음 달 매출, 실제 댓글 */
function IntentSection() {
  return (
    <section className={`${CARD} p-5`}>
      <h2 className="text-[15px] font-bold">댓글로 본 구매 전환</h2>
      <p className="mt-1 text-[12px] leading-relaxed text-[#64748b]">
        6개 회원사 콘텐츠 댓글 1,652개를 수집해 AI로 분류(검수 정확도 약 88%). 구매 의향 = 구매처 문의 + 구매 인증. 여러 브랜드가 함께 나온 콘텐츠 댓글은 각 브랜드에 모두 셈.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-[13px]">
          <thead>
            <tr className="border-b border-[#f2ebdd] text-left text-[12px] text-[#64748b]">
              <th className="py-1.5">회원사</th>
              <th>구매 의향 댓글이 많았던 달</th>
              <th>다음 달 매출</th>
              <th>그 뒤</th>
            </tr>
          </thead>
          <tbody>
            {INTENT_MATCH.map(r => (
              <tr key={r.brand} className="border-b border-[#f8f4ec]">
                <td className="py-1.5 font-semibold">{r.brand}</td>
                <td>{r.peak}</td>
                <td className={r.ok ? 'font-bold text-emerald-700' : 'text-red-600'}>{r.next}</td>
                <td className="text-[#64748b]">{r.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[13px] font-semibold text-[#334155]">6곳 중 5곳: 구매 의향 댓글이 몰린 다음 달에 매출이 시장보다 14~45%p 더 성장 — 댓글이 매출보다 한 달 먼저 움직임.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {GROUPS.map(g => (
          <div key={g.key}>
            <p className="mb-2 text-[12px] font-semibold text-[#64748b]">{g.title}</p>
            <ul className="space-y-2">
              {INTENT_COMMENTS.filter(c => c.group === g.key).map(c => (
                <li key={c.body} className="rounded-[6px] border border-[#f2ebdd] px-3 py-2 text-[13px]">
                  <p className="leading-snug">「{c.body}」</p>
                  {c.ko ? <p className="mt-1 text-[12px] text-[#3557d6]">→ {c.ko}</p> : null}
                  <p className="mt-1 text-[11px] text-[#94a3b8]">
                    {c.platform} · {c.brand}
                    {c.likes ? ` · 좋아요 ${c.likes}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
