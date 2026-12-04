'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Content } from '@/lib/types'
import { V2_LOC_COLORS, normalizeLocationName } from '@/lib/v2-analytics'
import { contentViews } from '@/lib/content-views'

interface Card { name: string; color: string; tag: string; viewsRaw: number; influencers: number; uploaded: number }

/** 약국별 방문 현황 — 지점 카드를 누르면 그 지점 방문 인원만 */
export default function StoreVisitModal({ contents, cards, onClose }: { contents: Content[]; cards: Card[]; onClose: () => void }) {
  const [loc, setLoc] = useState('전체')
  const [q, setQ] = useState('')

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const people = useMemo(() => {
    const rows = loc === '전체' ? contents : contents.filter(c => normalizeLocationName(c.location) === loc)
    const m = new Map<string, { name: string; url: string | null; channel: string; followers: number; stores: Set<string>; visits: string[]; uploaded: number; views: number }>()
    for (const r of rows) {
      const p = m.get(r.influencer_name) ?? { name: r.influencer_name, url: r.profile_url, channel: r.channel, followers: r.follower_count ?? 0, stores: new Set(), visits: [], uploaded: 0, views: 0 }
      p.stores.add(normalizeLocationName(r.location))
      if (r.visit_date) p.visits.push(r.visit_date)
      if (r.upload_url) p.uploaded++
      p.views += contentViews(r)
      p.url ??= r.profile_url
      m.set(r.influencer_name, p)
    }
    const s = q.trim().toLowerCase()
    return [...m.values()].filter(p => !s || p.name.toLowerCase().includes(s)).sort((a, b) => b.views - a.views)
  }, [contents, loc, q])

  const total = cards.reduce((a, c) => a + c.viewsRaw, 0)
  const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`

  return (
    <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-2 sm:p-6" onClick={onClose}>
      <div className="w-full max-w-[1200px] max-h-[92vh] flex flex-col bg-[#fdf9f1] rounded-[10px] shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()} role="dialog" aria-label="약국별 방문 현황">
        <div className="flex items-center gap-2 px-4 sm:px-5 py-3.5 border-b border-[#f0e9da] bg-white">
          <h3 className="m-0 text-[18px] font-extrabold text-[#1a1d2e]">약국별 방문 현황</h3>
          <span className="text-[11.5px] text-[#6b6558]">· 지점을 누르면 그 지점 방문 인원만 보여요</span>
          <button onClick={onClose} className="ml-auto text-[20px] leading-none text-[#6b6558] hover:text-[#1a1d2e] px-2" aria-label="닫기">✕</button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {[{ name: '전체', color: '#1a1d2e', tag: '', viewsRaw: total, influencers: new Set(contents.map(c => c.influencer_name)).size, uploaded: cards.reduce((a, c) => a + c.uploaded, 0) }, ...cards].map(c => {
              const on = loc === c.name
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setLoc(c.name)}
                  aria-pressed={on}
                  className={`text-left min-w-0 rounded-[6px] p-2.5 border transition-all ${on ? 'bg-[#1a1d2e] text-white border-[#1a1d2e]' : 'bg-white border-[#f0e9da] hover:shadow-[0_4px_16px_rgba(30,41,59,0.08)]'}`}
                  style={{ borderTop: `3px solid ${on ? '#1a1d2e' : V2_LOC_COLORS[c.name] ?? c.color}` }}
                >
                  <div className="flex items-center gap-1 text-[12px] font-extrabold whitespace-nowrap">
                    {c.name === '전체' ? '전체 지점' : c.name}
                    <span className={`ml-auto text-[10px] font-normal truncate ${on ? 'text-white/60' : 'text-[#6b6558]'}`}>{c.tag}</span>
                  </div>
                  <div className="text-[15px] font-extrabold mt-1 truncate tabular-nums">{c.viewsRaw.toLocaleString()}</div>
                  <div className={`text-[11px] whitespace-nowrap ${on ? 'text-white/60' : 'text-[#6b6558]'}`}>{c.influencers}명 · {c.uploaded}건</div>
                </button>
              )
            })}
          </div>

          <div className="bg-white border border-[#f2ebdd] rounded-[6px] shadow-[0_4px_16px_rgba(30,41,59,0.06)] p-4">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="text-[16px] font-extrabold text-[#1a1d2e]">{loc === '전체' ? '전체 방문 인원' : `${loc} 방문 인원`}</span>
              <span className="text-[12px] text-[#6b6558]">{people.length}명</span>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="이름 검색" className="ml-auto w-[160px] text-[12px] rounded-[6px] border border-[#e8dfcf] bg-[#fbf9f4] px-2.5 py-1.5 outline-none focus:border-[#3557d6]" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-[12.5px] border-collapse">
                <thead>
                  <tr className="text-[11px] text-[#6b6558] text-left">
                    {['인플루언서', '채널 · 팔로워', loc === '전체' ? '방문 지점' : null, '방문일', '업로드', '조회수'].filter(Boolean).map(h => (
                      <th key={h} className={`font-semibold pb-2 px-2 border-b border-[#f2ebdd] whitespace-nowrap ${h === '조회수' || h === '업로드' ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {people.map(p => (
                    <tr key={p.name} className="border-b border-[#f4efe4] last:border-b-0 hover:bg-[#faf8f3]">
                      <td className="py-2.5 px-2 font-bold text-[#1a1d2e]">
                        {p.url ? <a href={p.url} target="_blank" rel="noreferrer" className="hover:text-[#3557d6]">{p.name} <span className="text-[11px] text-[#9a9486]">↗</span></a> : p.name}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap text-[#4a4538]">{p.channel}{p.followers ? ` · ${p.followers.toLocaleString()}` : ''}</td>
                      {loc === '전체' && <td className="py-2.5 px-2 text-[#4a4538]">{[...p.stores].join(', ')}</td>}
                      <td className="py-2.5 px-2 text-[#4a4538]">{[...new Set(p.visits)].sort().map(md).join(', ') || '–'}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{p.uploaded}건</td>
                      <td className="py-2.5 px-2 text-right font-extrabold tabular-nums">{p.views.toLocaleString()}</td>
                    </tr>
                  ))}
                  {people.length === 0 && (
                    <tr><td colSpan={6} className="py-6 text-center text-[#9a9486]">방문 인원이 없습니다.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
