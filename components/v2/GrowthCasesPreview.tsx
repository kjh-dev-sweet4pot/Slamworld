'use client'

import Link from 'next/link'
import PlatformIcon from '@/components/v2/PlatformIcon'
import { useEffect, useState } from 'react'
import { useAccess } from '@/lib/access-context'

type PreviewCase = { key: string; brand: string; tier: 'A' | 'B'; color: string; logo?: string; summary: string; headline: string; highlight: string; salesGrowth: Record<string, number | null>; sales: Record<string, number> | null; posts: Record<string, number> }
type PreviewComment = { group: string; body: string; ko?: string; platform: string; brand: string; likes?: number }
type PreviewData = { mode: 'full' | 'partner'; months: string[]; cases: PreviewCase[]; marketGrowth: Record<string, number | null>; intentComments: PreviewComment[]; short: Record<string, string> }

const pct = (v: number | null | undefined) => (v === null || v === undefined ? '–' : `${v > 0 ? '+' : ''}${v.toFixed(0)}%`)

/** 홈 02 오른쪽 — 성장 사례 Group A 요약, 누르면 /growth-cases 전체보기 */
export default function GrowthCasesPreview() {
  const { level } = useAccess()
  const [d, setD] = useState<PreviewData | null>(null)
  useEffect(() => {
    if (level !== 'full' && level !== 'partner') return
    fetch('/api/growth-cases')
      .then(r => r.json())
      .then(j => (j.error ? null : setD(j)))
      .catch(() => {})
  }, [level])
  const [i, setI] = useState(0)
  if (!d) return null
  // 내부는 Group A 중 성장률 높은 순으로 한 곳씩, 회원사는 자기 브랜드 한 곳
  const list = (d.mode === 'full' ? d.cases.filter(c => c.tier === 'A') : d.cases).sort(
    (a, b) => (b.salesGrowth[b.highlight] ?? 0) - (a.salesGrowth[a.highlight] ?? 0),
  )
  if (!list.length) return null
  const c = list[i % list.length]
  const g = c.salesGrowth[c.highlight]
  const m = d.marketGrowth[c.highlight]
  // 콘텐츠 업로드 시작 달 기준 이전/이후 월평균 매출 (회원사 화면은 금액 대신 성장률로 만든 지수)
  const line = d.months.map((mm, k) => {
    if (c.sales) return c.sales[mm] ?? 0
    let idx = 100
    for (let j = 1; j <= k; j++) idx *= 1 + (c.salesGrowth[d.months[j]] ?? 0) / 100
    return idx
  })
  const fi = d.months.findIndex(mm => (c.posts?.[mm] ?? 0) > 0)
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)
  const before = fi > 0 ? avg(line.slice(0, fi)) : 0
  const lift = before ? Math.round((avg(line.slice(fi)) / before - 1) * 100) : null
  const mon = (mm: string) => `${Number(mm.slice(5))}월`
  const maxL = Math.max(1, ...line)
  const SW = 180, SH = 56
  const name = d.short?.[c.key] ?? c.brand
  const comments = (d.intentComments ?? []).filter(x => x.brand.split(' · ').includes(name)).sort((a, b) => Number(b.group === 'bought') - Number(a.group === 'bought')).slice(0, 3)
  const sx = (k: number) => 4 + (k * (SW - 8)) / Math.max(1, line.length - 1)
  const sy = (v: number) => SH - 4 - (v / maxL) * (SH - 10)
  const step = (e: React.MouseEvent, n: number) => {
    e.preventDefault()
    setI(v => (v + n + list.length) % list.length)
  }

  return (
    <Link href="/growth-cases" className="group block overflow-hidden rounded-[6px] border border-[#f2ebdd] bg-white shadow-[0_4px_16px_rgba(30,41,59,.06)] transition hover:border-[#3557d6]">
      <div className="px-6 py-6 text-white" style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}cc)` }}>
        <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-white/85">
          <span>{d.mode === 'full' ? '성장 사례 · Group A' : '우리 브랜드 성장 사례'}</span>
          <span className="group-hover:underline">전체보기 →</span>
        </div>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 truncate text-[28px] font-extrabold">
              {c.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.logo} alt="" className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5" />
              ) : null}
              {c.brand}
            </p>
            <p className="mt-1 text-[14px] text-white/90">
              {lift != null ? `${mon(d.months[fi])} 콘텐츠 업로드 → 이후 매출 상승 · ${Number(c.highlight.slice(5))}월 ${pct(g)} (시장 ${pct(m)})` : c.summary}
            </p>
          </div>
          <div className="flex shrink-0 items-end gap-3">
            {fi > 0 ? (
              <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} aria-hidden className="hidden sm:block">
                <rect x={sx(fi) - 4} y="0" width={SW - sx(fi) + 4} height={SH} rx="4" fill="#fff" fillOpacity="0.16" />
                <line x1={sx(fi) - 4} x2={sx(fi) - 4} y1="0" y2={SH} stroke="#fff" strokeOpacity="0.8" strokeDasharray="2 2" />
                <polyline points={line.slice(0, fi + 1).map((v, k) => `${sx(k)},${sy(v)}`).join(' ')} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="2 2" />
                <polyline points={line.slice(fi).map((v, k) => `${sx(fi + k)},${sy(v)}`).join(' ')} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={sx(line.length - 1)} cy={sy(line[line.length - 1])} r="2.8" fill="#fff" />
              </svg>
            ) : null}
            <div className="text-right">
              <p className="text-[48px] font-extrabold leading-none tabular-nums">{lift != null ? pct(lift) : pct(g)}</p>
              <p className="mt-1.5 text-[12px] text-white/85">
                {lift != null ? `콘텐츠 업로드 후 월평균 매출 · ${mon(d.months[fi])}~` : `${Number(c.highlight.slice(5))}월 매출 · 시장 ${pct(m)}`}
              </p>
            </div>
          </div>
        </div>
      </div>
      {comments.length ? (
        <div className="border-b border-[#f1f5f9] px-6 pt-4 pb-3">
          <p className="mb-2 text-[12px] font-bold text-[#64748b]">💬 고객 댓글</p>
          <ul className="grid gap-2.5 md:grid-cols-3">
            {comments.map(x => {
              return (
                <li key={x.body} className="flex gap-2">
                  <PlatformIcon platform={x.platform} size={26} />
                  <div className="min-w-0 flex-1 rounded-[12px] rounded-tl-[4px] bg-[#f1f4fa] px-3 py-2">
                    <p className="line-clamp-2 text-[12.5px] leading-snug text-[#1e293b]">{x.ko || x.body}</p>
                    {x.ko ? <p className="mt-1 line-clamp-1 text-[11px] text-[#94a3b8]">{x.body}</p> : null}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-3 px-6 py-3.5">
        <p className="min-w-0 text-[13.5px] leading-snug text-[#475569]">{c.headline}</p>
        {list.length > 1 ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <button type="button" aria-label="이전 회사" onClick={e => step(e, -1)} className="h-6 w-6 rounded-full border border-[#e2e8f0] text-[12px] hover:bg-[#f8fafc]">
              ‹
            </button>
            {list.map((x, k) => (
              <span key={x.key} className="h-1.5 w-1.5 rounded-full" style={{ background: k === i % list.length ? c.color : '#cbd5e1' }} />
            ))}
            <button type="button" aria-label="다음 회사" onClick={e => step(e, 1)} className="h-6 w-6 rounded-full border border-[#e2e8f0] text-[12px] hover:bg-[#f8fafc]">
              ›
            </button>
          </div>
        ) : null}
      </div>
    </Link>
  )
}
