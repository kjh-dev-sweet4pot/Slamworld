'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAccess } from '@/lib/access-context'

type PreviewCase = { key: string; brand: string; tier: 'A' | 'B'; color: string; logo?: string; summary: string; headline: string; highlight: string; salesGrowth: Record<string, number | null> }
type PreviewData = { mode: 'full' | 'partner'; cases: PreviewCase[]; marketGrowth: Record<string, number | null> }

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
  const step = (e: React.MouseEvent, n: number) => {
    e.preventDefault()
    setI(v => (v + n + list.length) % list.length)
  }

  return (
    <Link href="/growth-cases" className="group block overflow-hidden rounded-[6px] border border-[#f2ebdd] bg-white shadow-[0_4px_16px_rgba(30,41,59,.06)] transition hover:border-[#3557d6]">
      <div className="px-5 py-4 text-white" style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}cc)` }}>
        <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-white/85">
          <span>{d.mode === 'full' ? '성장 사례 · Group A' : '우리 브랜드 성장 사례'}</span>
          <span className="group-hover:underline">전체보기 →</span>
        </div>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 truncate text-[22px] font-extrabold">
              {c.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.logo} alt="" className="h-8 w-8 shrink-0 rounded-full bg-white object-contain p-0.5" />
              ) : null}
              {c.brand}
            </p>
            <p className="mt-0.5 text-[12.5px] text-white/90">{c.summary}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[34px] font-extrabold leading-none tabular-nums">{pct(g)}</p>
            <p className="mt-1 text-[11px] text-white/80">{Number(c.highlight.slice(5))}월 매출 · 시장 {pct(m)}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <p className="min-w-0 text-[12.5px] leading-snug text-[#475569]">{c.headline}</p>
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
