'use client'

import { useEffect, useState } from 'react'
import LoginGate from '@/components/LoginGate'
import { useAccess } from '@/lib/access-context'
import PlatformIcon from '@/components/v2/PlatformIcon'
// 숫자는 /api/growth-cases 에서만 받는다 — 화면 번들에 매출이 실리지 않게 타입만 import
import type { GrowthCase, IntentComment, Month } from '@/lib/growth-cases'

type Case = Omit<GrowthCase, 'sales'> & { sales: Record<Month, number> | null; salesGrowth: Record<Month, number | null> }
type Data = {
  mode: 'full' | 'partner'
  months: Month[]
  market?: Record<Month, number>
  marketGrowth: Record<Month, number | null>
  cases: Case[]
  intentMatch: { brand: string; peak: string; next: string; after: string; ok: boolean; total: number }[]
  intentComments: IntentComment[]
  optipharmWeekly: { week: string; sales: number | null; share: number; posts: number | null; eng: { v: number; l: number; s: number; c: number } }[]
  short: Record<string, string>
}

const CARD = 'bg-white border border-[#e5e9f2] rounded-[10px] shadow-[0_4px_16px_rgba(30,41,59,.06)]'
const man = (v: number) => (v >= 100_000_000 ? `${(v / 100_000_000).toFixed(2)}억` : `${Math.round(v / 10_000).toLocaleString('ko-KR')}만`)
const short = (v: number) => (v >= 10_000 ? `${(v / 10_000).toFixed(v >= 1_000_000 ? 0 : 1).replace(/\.0$/, '')}만` : v.toLocaleString('ko-KR'))
const pct = (v: number | null | undefined) => (v === null || v === undefined ? '–' : `${v > 0 ? '+' : ''}${v.toFixed(0)}%`)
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
  const { level } = useAccess()
  const [data, setData] = useState<Data | null>(null)
  const [videos, setVideos] = useState<Record<string, string>>({})
  const [err, setErr] = useState<string | null>(null)
  const allowed = level === 'full' || level === 'partner'
  useEffect(() => {
    if (!allowed) return
    fetch('/api/growth-cases')
      .then(r => r.json())
      .then(d => (d.error ? setErr(d.error) : setData(d)))
      .catch(() => setErr('불러오지 못했습니다.'))
    fetch('/api/growth-cases/videos')
      .then(r => r.json())
      .then(d => setVideos(d.videos ?? {}))
      .catch(() => {})
  }, [allowed])

  if (!allowed) return <main className="mx-auto max-w-3xl px-4 py-16 text-center text-[15px] text-[#64748b]">볼 수 있는 권한이 없습니다.</main>
  if (err) return <main className="mx-auto max-w-3xl px-4 py-16 text-center text-[15px] text-[#64748b]">{err}</main>
  if (!data) return <main className="mx-auto max-w-3xl px-4 py-16 text-center text-[14px] text-[#94a3b8]">불러오는 중…</main>

  const partner = data.mode === 'partner'
  if (partner && !data.cases.length)
    return <main className="mx-auto max-w-3xl px-4 py-16 text-center text-[15px] text-[#64748b]">아직 정리된 성과 카드가 없습니다. 담당자가 준비 중이에요.</main>

  return (
    <main className={`mx-auto space-y-6 px-4 py-8 text-[#1e293b] ${partner ? 'max-w-4xl' : 'max-w-7xl'}`}>
      <header>
        <p className="text-[12px] font-bold tracking-wide text-[#3557d6]">{partner ? 'BRANDSLAM × OWM · 성과 카드' : 'INTERNAL · 회원사 성과 카드보드'}</p>
        <h1 className="text-[26px] font-extrabold leading-tight sm:text-[30px]">{partner ? `${data.cases[0].brand} 마케팅 성과` : '브랜드슬램 마케팅 → 회원사 매출 성장'}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#64748b]">
          OWM 매장 매출(ERP 매칭 기준)과 BrandSlam 콘텐츠 게시일·조회수·인게이지, 댓글을 한 카드에 모았습니다. 성장률은 같은 달 OWM 전체 성장률과 비교합니다
          (지점 개점 효과 제외). 함께 움직였다는 근거이며 인과를 단정하지는 않습니다.
          {partner ? ' 매출은 금액 없이 성장률로만 표시합니다.' : ''}
        </p>
      </header>


      {partner ? (
        <BrandCard c={data.cases[0]} d={data} videos={videos} big />
      ) : (
        <>
          {(['A', 'B'] as const).map(t => (
            <section key={t}>
              <h2 className="mb-3 text-[18px] font-extrabold">{t === 'A' ? 'A · 매출 전환 근거가 강한 브랜드' : 'B · 성장의 계기를 만든 브랜드'}</h2>
              <div className="grid gap-5 lg:grid-cols-2">
                {data.cases
                  .filter(c => c.tier === t)
                  .map(c => (
                    <BrandCard key={c.key} c={c} d={data} videos={videos} />
                  ))}
              </div>
            </section>
          ))}
          <p className="text-[11px] text-[#94a3b8]">
            제외: 리포데이·헤브블루·트러블레스·옵티마(콘텐츠 후 매출 정체/감소), 나인위시스·라보타치·텐더가든·스킨스탠다드(매출 규모가 작거나 11월 첫 게시라 판단 불가).
          </p>
        </>
      )}
    </main>
  )
}

/** 회원사 한 곳의 모든 정보를 한 카드에 — 브랜드 컬러 헤더 */
function BrandCard({ c, d, videos, big = false }: { c: Case; d: Data; videos: Record<string, string>; big?: boolean }) {
  const name = d.short[c.key]
  const match = d.intentMatch.find(r => r.brand === name)
  const comments = d.intentComments.filter(x => x.brand.split(' · ').includes(name))
  const totViews = d.months.reduce((a, m) => a + (c.eng[m]?.v ?? 0), 0)
  const totPosts = d.months.reduce((a, m) => a + c.posts[m], 0)
  const totEng = d.months.reduce((a, m) => a + (c.eng[m] ? c.eng[m]!.l + c.eng[m]!.s + c.eng[m]!.sh + c.eng[m]!.c : 0), 0)
  return (
    <article className={`${CARD} overflow-hidden`}>
      <div className="px-5 py-4 text-white" style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}cc)` }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {c.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.logo} alt={`${c.brand} 로고`} className="h-10 w-10 rounded-full bg-white object-contain p-1" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-[15px] font-extrabold">{name.slice(0, 1)}</span>
            )}
            <h3 className={`${big ? 'text-[24px]' : 'text-[20px]'} font-extrabold`}>{c.brand}</h3>
          </div>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
            {c.tier === 'A' ? '매출 전환 근거 강함' : '성장의 계기'} · 입점 {c.entered.replace('-', '.')}
          </span>
        </div>
        <p className="mt-2 text-[14px] font-semibold leading-snug text-white/95">{c.headline}</p>
      </div>

      <div className="grid grid-cols-2 gap-px bg-[#e5e9f2] sm:grid-cols-4">
        <Kpi label={`${mLabel(c.highlight)} 매출 성장`} value={pct(c.salesGrowth[c.highlight])} sub={`시장 ${pct(d.marketGrowth[c.highlight])}`} color={c.color} />
        <Kpi label="콘텐츠" value={`${totPosts}건`} sub="7~11월 게시" color={c.color} />
        <Kpi label="조회수" value={`${short(totViews)}회`} sub="7~11월 합계" color={c.color} />
        <Kpi label="인게이지" value={short(totEng)} sub="좋아요·저장·공유·댓글" color={c.color} />
      </div>

      <div className="space-y-5 p-5">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <SecTitle>성장률 · 브랜드 vs 시장</SecTitle>
            <GrowthBars c={c} d={d} />
          </div>
          <div>
            <SecTitle>콘텐츠 조회수(막대) · 매출 흐름(선)</SecTitle>
            <ViewsVsSales c={c} d={d} />
          </div>
        </div>

        <ul className="list-disc space-y-1 pl-4 text-[13px] leading-relaxed">
          {c.points.map(p => (
            <li key={p}>{p}</li>
          ))}
        </ul>

        <div className={`grid gap-5 ${big ? 'md:grid-cols-2' : ''}`}>
          <div>
            <SecTitle>댓글로 본 구매 전환</SecTitle>
            {match ? <ConversionFlow c={c} d={d} match={match} /> : null}
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {comments.slice(0, big ? 12 : 6).map(x => {
                return (
                  <li key={x.body} className="flex gap-2.5">
                    <PlatformIcon platform={x.platform} size={30} />
                    <div className="min-w-0 flex-1">
                      <div className="rounded-[14px] rounded-tl-[4px] bg-[#f1f4fa] px-3 py-2">
                        <p className="text-[13px] leading-snug text-[#1e293b]">{x.body}</p>
                        {x.ko ? (
                          <p className="mt-1.5 border-t border-[#dde3ee] pt-1.5 text-[12px] font-medium leading-snug" style={{ color: c.color }}>
                            {x.ko}
                          </p>
                        ) : null}
                      </div>
                      <p className="mt-1 pl-1 text-[10.5px] text-[#94a3b8]">
                        {x.platform}
                        {x.likes ? ` · ♥ ${x.likes}` : ''}
                      </p>
                    </div>
                  </li>
                )
              })}
              {!comments.length ? <li className="text-[12px] text-[#94a3b8]">대표 댓글 없음</li> : null}
            </ul>
          </div>
          <div>
            <SecTitle>대표 레퍼런스</SecTitle>
            <div className="space-y-2">
              {c.refs.map(r => (
                <RefCard key={r.url} r={r} video={videos[r.url]} color={c.color} />
              ))}
            </div>
          </div>
        </div>

        {c.key === 'optipharm' && d.optipharmWeekly.length ? <OptipharmWeekly d={d} color={c.color} /> : null}
      </div>
    </article>
  )
}

function Kpi({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="bg-white px-4 py-3">
      <p className="text-[11px] text-[#64748b]">{label}</p>
      <p className="text-[20px] font-extrabold tabular-nums" style={{ color }}>
        {value}
      </p>
      <p className="text-[11px] text-[#94a3b8]">{sub}</p>
    </div>
  )
}

const SecTitle = ({ children }: { children: React.ReactNode }) => <p className="mb-2 text-[12px] font-semibold text-[#64748b]">{children}</p>

/** 월별 브랜드·시장 성장률 막대 2개 */
function GrowthBars({ c, d }: { c: Case; d: Data }) {
  const rows = d.months.slice(1).map(m => ({ m, b: c.salesGrowth[m], k: d.marketGrowth[m] }))
  const cap = (v: number | null) => (v === null || Math.abs(v) > 200 ? null : v)
  const vals = rows.flatMap(r => [cap(r.b), cap(r.k)]).filter((v): v is number => v !== null)
  const top = Math.max(10, ...vals)
  const bot = Math.min(0, ...vals)
  const H = 130
  const y = (v: number) => ((top - v) / (top - bot)) * H
  const zero = y(0)
  const bar = (v: number | null, color: string, bold: boolean) => {
    const cv = cap(v)
    if (cv === null)
      return (
        <div className="flex w-7 flex-col items-center justify-end" style={{ height: zero }}>
          <span className="text-[10px] font-bold text-amber-700">{v === null ? '–' : v > 200 ? `${pct(v)}↑` : '신규'}</span>
        </div>
      )
    const h = Math.max(2, Math.abs(y(cv) - zero))
    return (
      <div className="relative w-7" style={{ height: H }}>
        <div className="absolute left-0 right-0 rounded-[3px]" style={{ background: color, ...(cv >= 0 ? { top: zero - h, height: h } : { top: zero, height: h }) }} />
        <span
          className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] tabular-nums ${bold ? 'font-bold text-[#1e293b]' : 'text-[#64748b]'}`}
          style={cv >= 0 ? { top: zero - h - 14 } : { top: zero + h + 2 }}
        >
          {pct(cv)}
        </span>
      </div>
    )
  }
  return (
    <div className="relative rounded-[6px] bg-[#f8fafc] px-2 pt-5 pb-2">
      <div className="absolute left-2 right-2 border-t border-dashed border-[#94a3b8]" style={{ top: 20 + zero }} />
      <div className="flex items-start justify-around">
        {rows.map(r => {
          const win = r.b !== null && r.k !== null && cap(r.b) !== null && r.b > r.k
          return (
            <div key={r.m} className="flex flex-col items-center">
              <div className="flex items-start gap-0.5">
                {bar(r.b, r.m === c.highlight ? c.color : `${c.color}88`, true)}
                {bar(r.k, '#cbd5e1', false)}
              </div>
              <span className={`mt-5 text-[11px] ${win ? 'font-bold text-emerald-700' : 'text-[#64748b]'}`}>
                {mLabel(r.m)}
                {win ? ' ▲' : ''}
              </span>
            </div>
          )
        })}
      </div>
      <p className="mt-1 flex justify-center gap-3 text-[10px] text-[#64748b]">
        <span className="flex items-center gap-1">
          <i className="inline-block h-2 w-2 rounded-[2px]" style={{ background: c.color }} />
          {c.brand.split(' ')[0]}
        </span>
        <span className="flex items-center gap-1">
          <i className="inline-block h-2 w-2 rounded-[2px] bg-[#cbd5e1]" />
          OWM 전체
        </span>
      </p>
    </div>
  )
}

/** 막대 = 그 달 조회수, 선 = 매출(full: 금액, partner: 첫 달=100 지수 + 전월 대비 %) */
function ViewsVsSales({ c, d }: { c: Case; d: Data }) {
  const W = 300
  const H = 190
  const pad = { l: 8, r: 8, t: 22, b: 48 }
  const vOf = (m: Month) => c.eng[m]?.v ?? 0
  const maxV = Math.max(1, ...d.months.map(vOf))
  const line = d.months.map((m, i) => {
    if (c.sales) return c.sales[m]
    let idx = 100
    for (let j = 1; j <= i; j++) idx *= 1 + (c.salesGrowth[d.months[j]] ?? 0) / 100
    return idx
  })
  const maxS = Math.max(...line, 1)
  const cw = (W - pad.l - pad.r) / d.months.length
  const cx = (i: number) => pad.l + cw * i + cw / 2
  const ph = (v: number) => (v / maxV) * (H - pad.t - pad.b) * 0.9
  const sy = (v: number) => pad.t + (1 - v / maxS) * (H - pad.t - pad.b) * 0.9
  const label = (i: number) => (c.sales ? man(line[i]) : i === 0 ? '' : pct(c.salesGrowth[d.months[i]]))
  // 콘텐츠 업로드 시작 달 — 이전/이후를 나눠 이후 성장세를 강조
  const fi = d.months.findIndex(m => (c.posts[m] ?? 0) > 0)
  const split = fi > 0
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)
  const before = split ? avg(line.slice(0, fi)) : 0
  const after = split ? avg(line.slice(fi)) : 0
  const lift = before ? Math.round((after / before - 1) * 100) : null
  const bx = split ? cx(fi) - cw / 2 : 0
  const pts = (from: number, to: number) => line.slice(from, to).map((v, k) => `${cx(from + k)},${sy(v)}`).join(' ')
  return (
    <div>
    {split && lift != null ? (
      <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-extrabold text-white" style={{ background: c.color }}>
        콘텐츠 업로드 후 월평균 매출 {lift >= 0 ? '+' : ''}{lift}%
        <span className="font-semibold text-white/85">({mLabel(d.months[fi])}~ vs 이전)</span>
      </p>
    ) : null}
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${c.brand} 콘텐츠 조회수와 매출`}>
      {split ? (
        <g>
          <rect x={bx} y={2} width={W - pad.r - bx} height={H - pad.b - 2} rx="6" fill={c.color} fillOpacity="0.07" />
          <line x1={bx} x2={bx} y1={2} y2={H - pad.b} stroke={c.color} strokeWidth="1.5" strokeDasharray="4 3" />
          <text x={bx + 5} y={12} fontSize="9.5" fontWeight="800" fill={c.color}>
            콘텐츠 업로드 시작 →
          </text>
        </g>
      ) : null}
      {d.months.map((m, i) => (
        <g key={m}>
          <rect x={cx(i) - 14} y={H - pad.b - ph(vOf(m))} width="28" height={Math.max(1, ph(vOf(m)))} rx="3" fill={c.color} fillOpacity="0.22" />
          {vOf(m) ? (
            <text x={cx(i)} y={H - pad.b - 5} textAnchor="middle" fontSize="9.5" fill={c.color} fontWeight="700">
              ▶{short(vOf(m))}
            </text>
          ) : null}
          <text x={cx(i)} y={H - pad.b + 14} textAnchor="middle" fontSize="10.5" fill="#64748b">
            {mLabel(m)}
          </text>
          {c.eng[m] ? (
            <g>
              <title>{`${mLabel(m)} · ${c.posts[m]}건 · 조회 ${c.eng[m]!.v.toLocaleString('ko-KR')} · 좋아요 ${c.eng[m]!.l.toLocaleString('ko-KR')} · 저장 ${c.eng[m]!.s.toLocaleString('ko-KR')} · 공유 ${c.eng[m]!.sh.toLocaleString('ko-KR')} · 댓글 ${c.eng[m]!.c.toLocaleString('ko-KR')}`}</title>
              <text x={cx(i)} y={H - pad.b + 28} textAnchor="middle" fontSize="9.5" fill="#475569">
                {c.posts[m]}건
              </text>
              <text x={cx(i)} y={H - pad.b + 40} textAnchor="middle" fontSize="9.5" fill="#b45309">
                ♥ {short(c.eng[m]!.l + c.eng[m]!.s + c.eng[m]!.sh + c.eng[m]!.c)}
              </text>
            </g>
          ) : null}
        </g>
      ))}
      {split ? (
        <>
          <polyline points={pts(0, fi + 1)} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />
          <polyline points={pts(fi, line.length)} fill="none" stroke={c.color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <polyline points={pts(0, line.length)} fill="none" stroke="#1e293b" strokeWidth="2" />
      )}
      {line.map((v, i) => {
        const post = split && i >= fi
        const col = !split ? '#1e293b' : post ? c.color : '#94a3b8'
        return (
          <g key={i}>
            <circle cx={cx(i)} cy={sy(v)} r={post ? 4.5 : 3.5} fill={col} stroke="#fff" strokeWidth={post ? 1.5 : 0} />
            <text x={cx(i)} y={sy(v) - 8} textAnchor="middle" fontSize={post ? 10.5 : 9.5} fill={post ? c.color : '#64748b'} fontWeight={post ? 800 : 600} stroke="#fff" strokeWidth="3" paintOrder="stroke">
              {label(i)}
            </text>
          </g>
        )
      })}
    </svg>
    </div>
  )
}

function RefCard({ r, video, color }: { r: Case['refs'][number]; video?: string; color: string }) {
  const [play, setPlay] = useState(false)
  return (
    <div className="rounded-[6px] border border-[#e5e9f2] px-3 py-2">
      <div className="flex items-baseline justify-between gap-2 text-[13px]">
        <span className="truncate font-semibold">
          {r.handle} <span className="font-normal text-[#94a3b8]">· {PF[r.platform]} · {r.date.slice(5).replace('-', '/')}</span>
        </span>
        <span className="shrink-0 font-bold tabular-nums">{r.views.toLocaleString('ko-KR')}회</span>
      </div>
      <p className="mt-0.5 text-[11px] text-[#64748b]">
        {r.saves ? `저장 ${r.saves.toLocaleString('ko-KR')} · ` : ''}
        {r.shares ? `공유 ${r.shares.toLocaleString('ko-KR')} · ` : ''}
        {r.brands}
      </p>
      <div className="mt-1.5 flex items-center gap-3 text-[12px]">
        {video ? (
          <button type="button" onClick={() => setPlay(v => !v)} className="rounded-[6px] px-2.5 py-1 font-semibold text-white" style={{ background: color }}>
            {play ? '닫기' : '▶ 원본 재생'}
          </button>
        ) : null}
        <a href={r.url} target="_blank" rel="noreferrer" className="text-[#64748b] hover:underline">
          원 게시물 ↗
        </a>
      </div>
      {play && video ? <video src={video} controls autoPlay playsInline className="mt-2 max-h-[420px] w-full rounded-[6px] bg-black" /> : null}
    </div>
  )
}

function OptipharmWeekly({ d, color }: { d: Data; color: string }) {
  const nf = (n: number) => n.toLocaleString('ko-KR')
  return (
    <div>
      <SecTitle>주별 OWM 매출 비중 · 게시 수 · 인게이지</SecTitle>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-[12.5px]">
          <thead>
            <tr className="text-[11px] text-[#94a3b8]">
              <td className="py-1">주(월~)</td>
              {d.optipharmWeekly.some(w => w.sales !== null) ? <td>매출</td> : null}
              <td colSpan={2}>OWM 내 비중</td>
              <td className="text-right">게시</td>
              <td className="text-right">인게이지(♡+저장+댓글)</td>
            </tr>
          </thead>
          <tbody>
            {d.optipharmWeekly.map(w => {
              const inter = w.eng.l + w.eng.s + w.eng.c
              return (
              <tr key={w.week} className="border-b border-[#f8f4ec]">
                <td className="w-16 py-1">{w.week}~</td>
                {w.sales !== null ? <td className="w-20 tabular-nums">{man(w.sales)}</td> : null}
                <td className="w-12 tabular-nums font-semibold">{w.share.toFixed(1)}%</td>
                <td>
                  <div className="h-2 rounded-full" style={{ width: `${(w.share / 10) * 100}%`, background: color }} />
                </td>
                <td className={`w-10 text-right tabular-nums ${w.posts && w.posts > 20 ? 'font-bold' : 'text-[#94a3b8]'}`}>{w.posts ?? '·'}</td>
                <td className="w-28 text-right tabular-nums text-[#475569]"
                  title={`조회 ${nf(w.eng.v)} · 좋아요 ${nf(w.eng.l)} · 저장 ${nf(w.eng.s)} · 댓글 ${nf(w.eng.c)}`}>
                  {inter ? nf(inter) : '·'}
                  {w.eng.v ? <span className="text-[10px] text-[#94a3b8]"> · 조회 {nf(w.eng.v)}</span> : null}
                </td>
              </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-[11px] text-[#94a3b8]">인게이지 = 그 주 발행완료 옵티팜 콘텐츠의 좋아요+저장+댓글 합(샤오홍슈는 조회수 미측정이라 조회는 참고값). 2026-12-01 기준.</p>
    </div>
  )
}

/**
 * 매출 전환 흐름 강조: ① 콘텐츠(그 달 게시·조회) → ② 구매 의향 댓글 → ③ 다음 달 매출(시장 대비)
 * 구매 의향 피크 달을 기준으로 같은 달 콘텐츠, 다음 달 매출을 맞춰 보여준다.
 */
function ConversionFlow({ c, d, match }: { c: Case; d: Data; match: Data['intentMatch'][number] }) {
  // peak 문자열에 여러 달이 있으면 마지막(가장 늦은) 달 기준 — 입점 직후 0 근처 기준달을 피해 다음 달 성장률이 폭주하지 않게
  const peakNums = [...match.peak.matchAll(/(\d+)월/g)].map(x => Number(x[1]))
  const peakM = peakNums.length ? peakNums[peakNums.length - 1] : 0
  const pm = d.months.find(m => Number(m.slice(5)) === peakM)
  const nm = pm ? d.months[d.months.indexOf(pm) + 1] : undefined
  const views = pm ? c.eng[pm]?.v ?? 0 : 0
  const posts = pm ? c.posts[pm] : 0
  const g = nm ? c.salesGrowth[nm] : null
  const mk = nm ? d.marketGrowth[nm] : null
  const diff = g !== null && mk !== null ? g - mk : null
  const step = 'flex-1 rounded-[8px] px-3 py-2.5 text-center'
  const arrow = <span className="self-center text-[18px] font-bold" style={{ color: c.color }}>→</span>
  return (
    <div className="mb-3">
      <div className="flex items-stretch gap-1.5">
        <div className={step} style={{ background: `${c.color}14` }}>
          <p className="text-[10.5px] font-semibold text-[#64748b]">① {peakM}월 콘텐츠</p>
          <p className="text-[18px] font-extrabold tabular-nums" style={{ color: c.color }}>
            {posts ? `${posts}건` : '–'}
          </p>
          <p className="text-[10.5px] text-[#64748b]">{views ? `조회 ${short(views)}` : '콘텐츠 누적 효과'}</p>
        </div>
        {arrow}
        <div className={step} style={{ background: `${c.color}22` }}>
          <p className="text-[10.5px] font-semibold text-[#64748b]">② 구매·관심 댓글</p>
          <p className="text-[18px] font-extrabold tabular-nums" style={{ color: c.color }}>
            {match.total}개
          </p>
          <p className="text-[10.5px] text-[#64748b]">7~11월 누적(구매처문의·인증·질문) · {match.peak} 집중</p>
        </div>
        {arrow}
        <div className={step} style={{ background: match.ok ? c.color : '#fee2e2' }}>
          <p className={`text-[10.5px] font-semibold ${match.ok ? 'text-white/85' : 'text-red-700'}`}>③ {nm ? `${Number(nm.slice(5))}월` : '다음 달'} 매출</p>
          <p className={`text-[22px] font-extrabold tabular-nums ${match.ok ? 'text-white' : 'text-red-700'}`}>{pct(g)}</p>
          <p className={`text-[10.5px] ${match.ok ? 'text-white/85' : 'text-red-700'}`}>
            시장 {pct(mk)}
            {diff !== null ? ` · ${diff > 0 ? '+' : ''}${diff.toFixed(0)}%p` : ''}
          </p>
        </div>
      </div>
      <p className="mt-1.5 text-[11.5px] text-[#64748b]">
        {match.ok ? '콘텐츠 → 구매·관심 댓글 → 다음 달 매출이 시장보다 빠르게 성장. ' : ''}
        {match.after}
      </p>
    </div>
  )
}
