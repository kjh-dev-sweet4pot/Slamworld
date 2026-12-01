'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAccess } from '@/lib/access-context'

type PreviewCase = { key: string; brand: string; tier: 'A' | 'B'; color: string; summary: string; highlight: string; salesGrowth: Record<string, number | null> }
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
  if (!d) return null
  // 내부는 Group A, 회원사는 자기 카드(등급 무관)
  const list = d.mode === 'full' ? d.cases.filter(c => c.tier === 'A') : d.cases
  if (!list.length) return null

  return (
    <Link
      href="/growth-cases"
      className="group block rounded-[6px] border border-[#f2ebdd] bg-white p-4 shadow-[0_4px_16px_rgba(30,41,59,.06)] transition hover:border-[#3557d6]"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[15px] font-extrabold text-[#1a1d2e]">
          {d.mode === 'full' ? '성장 사례 · Group A' : '우리 브랜드 성장 사례'}
        </p>
        <span className="text-[12px] font-semibold text-[#3557d6] group-hover:underline">전체보기 →</span>
      </div>
      <p className="mt-0.5 text-[11px] text-[#6b6558]">
        {d.mode === 'full' ? '영향력이 명확한 회사 — 콘텐츠 집중 다음 달, 매출이 시장보다 빠르게 성장' : '콘텐츠 이후 매출 성장률 (OWM 전체 대비)'}
      </p>
      <ul className="mt-3 space-y-2">
        {list.map(c => {
          const g = c.salesGrowth[c.highlight]
          const m = d.marketGrowth[c.highlight]
          return (
            <li key={c.key} className="flex items-center gap-3 rounded-[6px] px-3 py-2.5" style={{ background: `${c.color}10`, borderLeft: `4px solid ${c.color}` }}>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold text-[#1a1d2e]">{c.brand}</p>
                <p className="truncate text-[11.5px] text-[#6b6558]">{c.summary}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[20px] font-extrabold tabular-nums" style={{ color: c.color }}>
                  {pct(g)}
                </p>
                <p className="text-[10.5px] text-[#94a3b8]">시장 {pct(m)}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Link>
  )
}
