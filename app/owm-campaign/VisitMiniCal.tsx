'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { UpcomingVisit } from '@/app/api/upcoming-visits/route'

const YM = '2026-12'
const WD = ['일', '월', '화', '수', '목', '금', '토']
/** 지점 이름 비교용: 공백·'점' 제거 (명동 플래그십 = 명동플래그십점) */
export const storeKey = (s: string) => s.replace(/\s+/g, '').replace(/점$/, '')

/** 12월 방문 일정 미니 달력 — 보딩패스 allocations.visit_date 기준 */
/** 이름 비교용: 소문자·공백·@·괄호 제거, 괄호 앞부분 */
const nameKeys = (s: string) => {
  const n = (x: string) => x.toLowerCase().replace(/[\s@]/g, '')
  const m = s.match(/^(.*?)\s*\((.*?)\)\s*$/)
  return (m ? [m[1], m[2]] : [s]).map(n).filter(Boolean)
}

type Person = { name: string; store: string; url?: string | null }
const WIDE = '(min-width: 1180px)'

export default function VisitMiniCal({ store, people, onPick }: { store: string; people: Person[]; onPick: (p: Person) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  // 넓은 화면: 본문(.wrap) 바로 왼쪽에서 스크롤을 부드럽게 따라온다
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const place = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const wide = window.matchMedia(WIDE).matches
        el.classList.toggle('float', wide)
        if (!wide) { el.style.transform = ''; return }
        const host = el.offsetParent as HTMLElement | null
        const wrap = el.closest('.wrap') as HTMLElement | null
        if (!host || !wrap) return
        const h = host.getBoundingClientRect(), w = wrap.getBoundingClientRect()
        const x = w.left - h.left - el.offsetWidth - 16
        const y = Math.max(w.top - h.top + 20, window.scrollY - (h.top + window.scrollY) + 96)
        el.style.transform = `translate(${x}px, ${y}px)`
      })
    }
    place()
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => { window.removeEventListener('scroll', place); window.removeEventListener('resize', place); cancelAnimationFrame(raf) }
  }, [])
  // 모바일은 프로필 링크로 바로, 넓은 화면은 표의 그 줄로 이동
  const pick = (p: Person | undefined) => {
    if (!p) return
    if (!window.matchMedia(WIDE).matches && window.matchMedia('(max-width: 860px)').matches && p.url) { window.open(p.url, '_blank', 'noopener'); return }
    setOpen(false)
    onPick(p)
  }
  const personOf = (name: string) => { const ks = nameKeys(name); return people.find(p => nameKeys(p.name).some(k => ks.includes(k))) }
  const [showUndated, setShowUndated] = useState(false)
  const [open, setOpen] = useState(false)
  const [visits, setVisits] = useState<UpcomingVisit[] | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  useEffect(() => {
    fetch('/api/upcoming-visits').then(r => (r.ok ? r.json() : { data: [] })).then(j => setVisits(j.data ?? [])).catch(() => setVisits([]))
  }, [])
  useEffect(() => setSel(null), [store])

  const byDate = useMemo(() => {
    const m = new Map<string, UpcomingVisit[]>()
    for (const v of visits ?? []) {
      if (!v.date.startsWith(YM)) continue
      if (store !== 'all' && storeKey(v.store) !== storeKey(store)) continue
      m.set(v.date, [...(m.get(v.date) ?? []), v])
    }
    return m
  }, [visits, store])

  const [y, mo] = YM.split('-').map(Number)
  const lead = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() // 일요일 시작
  const days = new Date(Date.UTC(y, mo, 0)).getUTCDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => `${YM}-${String(i + 1).padStart(2, '0')}`)]
  const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)
  const total = [...byDate.values()].reduce((a, l) => a + l.length, 0)
  const list = sel ? byDate.get(sel) ?? [] : []
  // 캠페인 배정 인원 중 12월 방문일이 없는 사람 (보딩패스 배정 이름과 대조)
  const undated = useMemo(() => {
    if (!visits) return []
    const dated = new Set<string>()
    for (const v of visits) if (v.date.startsWith(YM)) for (const k of nameKeys(v.influencer_name)) dated.add(k)
    return people.filter(p => !nameKeys(p.name).some(k => dated.has(k)))
  }, [visits, people])

  const cal = (pop: boolean) => (
    <div className={`vcal${pop ? ' pop-in' : ''}`} ref={pop ? undefined : ref}>
      <div className="vcal-h"><b>12월 방문 일정</b><span>{visits ? `${total}건` : '…'}</span></div>
      <div className="vcal-g">
        {WD.map(w => <div key={w} className="vcal-w">{w}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />
          const n = byDate.get(d)?.length ?? 0
          return (
            <button key={d} type="button" disabled={!n} onClick={() => setSel(sel === d ? null : d)}
              className={`vcal-d${n ? ' on' : ''}${sel === d ? ' sel' : ''}${d === today ? ' today' : ''}`}
              title={n ? byDate.get(d)!.map(v => `${v.influencer_name} · ${v.store}`).join('\n') : undefined}>
              {Number(d.slice(8))}{n > 0 && <i>{n}</i>}
            </button>
          )
        })}
      </div>
      {sel && (
        <ul className="vcal-l">
          {list.map(v => { const p = personOf(v.influencer_name); return <li key={`${v.store}|${v.influencer_id}`} className={p ? 'go' : ''} onClick={() => pick(p)}><b>{v.influencer_name}</b><span>{store === 'all' ? v.store : v.done ? '완료' : '예정'}</span></li> })}
        </ul>
      )}
      {visits && (
        <div className="vcal-u">
          <button type="button" onClick={() => setShowUndated(x => !x)} disabled={!undated.length}>
            날짜 미정 <b>{undated.length}명</b>{undated.length > 0 && <span>{showUndated ? '▲' : '▼'}</span>}
          </button>
          {showUndated && (
            <ul className="vcal-l">
              {undated.map(p => <li key={`${p.store}|${p.name}`} className="go" onClick={() => pick(p)}><b>{p.name}</b>{store === 'all' && <span>{p.store}</span>}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  )
  return (
    <>
      {cal(false)}
      {/* 모바일: 따라다니는 동그란 달력 버튼 → 누르면 팝업 */}
      <button type="button" className="vcal-fab" aria-label="12월 방문 일정 달력 열기" onClick={() => setOpen(true)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        {visits && <i>{total}</i>}
      </button>
      {open && (
        <div className="vcal-bg" onClick={() => setOpen(false)}>
          <div onClick={e => e.stopPropagation()}>
            <button type="button" className="vcal-x" aria-label="닫기" onClick={() => setOpen(false)}>✕</button>
            {cal(true)}
          </div>
        </div>
      )}
    </>
  )
}
