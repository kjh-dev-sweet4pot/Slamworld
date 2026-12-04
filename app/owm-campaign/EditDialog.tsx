'use client'

import { useState } from 'react'
import type { CampaignPerson, CampaignStatus } from '@/lib/owm-campaign'

const STATUS: [CampaignStatus, string][] = [['fixed', '확정 · 촬영 예정'], ['schedule', '일정 조율'], ['nego', '협상 중'], ['contact', '컨택 중'], ['recruit', '모집 중']]
const PLATFORMS: [string, string][] = [['TikTok', '틱톡'], ['Instagram', '인스타그램'], ['RED', '샤오홍슈'], ['Douyin', '도우인']]

type Draft = Record<string, string>
const toDraft = (p: (CampaignPerson & { store?: string }) | null, store: string): Draft => ({
  store: p?.store ?? store,
  tier: p?.tier ?? '미들 이하',
  name: p?.name ?? '',
  region: p?.region ?? '',
  platform: p?.platform ?? 'TikTok',
  followers: String(p?.followers ?? ''),
  url: p?.url ?? '',
  status: p?.status ?? 'nego',
  statusRaw: p?.statusRaw ?? '',
  brands: (p?.brands ?? []).filter(b => b !== '옵티팜').join(' · '),
  products: p?.products ?? '',
  format: p?.format ?? '',
  guideline: p?.guideline ?? '',
  rate: String(p?.rate ?? ''),
  est: String(p?.est || ''),
  actual: p?.actual != null ? String(p.actual) : '',
})

/** 인플루언서 한 명 수정·추가·삭제 (full 계정) */
export default function EditDialog({ person, stores, defaultStore, onClose, onSaved }: {
  person: (CampaignPerson & { store?: string }) | null
  stores: string[]
  defaultStore: string
  onClose: () => void
  onSaved: () => void
}) {
  const [d, setD] = useState<Draft>(() => toDraft(person, defaultStore))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [confirmDel, setConfirmDel] = useState(false)
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setD(v => ({ ...v, [k]: e.target.value }))
  const orig = toDraft(person, defaultStore)

  async function send(method: 'POST' | 'PATCH' | 'DELETE') {
    setBusy(true)
    setErr('')
    try {
      let body: Record<string, unknown> | undefined
      if (method === 'POST') body = { ...d, brands: d.brands }
      if (method === 'PATCH') {
        body = { id: person!.id }
        for (const k of Object.keys(d)) if (d[k] !== orig[k]) body[k] = d[k]
      }
      const url = method === 'DELETE' ? `/api/owm-campaign/influencers?id=${person!.id}` : '/api/owm-campaign/influencers'
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || '저장하지 못했어요')
      onSaved()
    } catch (e) {
      setErr((e as Error).message)
      setBusy(false)
    }
  }

  const F = ({ k, label, wide, type = 'text', ph }: { k: string; label: string; wide?: boolean; type?: string; ph?: string }) => (
    <label className={`ed-f${wide ? ' wide' : ''}`}><span>{label}</span><input id={`ed-${k}`} type={type} value={d[k]} placeholder={ph} onChange={set(k)} /></label>
  )

  return (
    <div className="ed-bg" role="dialog" aria-modal="true" aria-label={person ? `${person.name} 수정` : '인플루언서 추가'} onClick={e => e.target === e.currentTarget && !busy && onClose()}>
      <div className="ed">
        <div className="ed-h"><b>{person ? `${person.name} 수정` : '인플루언서 추가'}</b><button className="ed-x" onClick={onClose} aria-label="닫기">×</button></div>
        <div className="ed-g">
          <label className="ed-f"><span>지점</span><select id="ed-store" value={d.store} onChange={set('store')}>{stores.map(s => <option key={s}>{s}</option>)}</select></label>
          {F({ k: 'tier', label: '구분', ph: '리드(메가) / 미들 이하' })}
          {F({ k: 'name', label: '인플루언서 이름', wide: true })}
          {F({ k: 'region', label: '권역', ph: '영미 / 중화 / 대만' })}
          <label className="ed-f"><span>플랫폼</span><select id="ed-platform" value={d.platform} onChange={set('platform')}>{PLATFORMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          {F({ k: 'followers', label: '팔로워', type: 'number' })}
          {F({ k: 'url', label: '프로필 링크', wide: true, ph: 'https://' })}
          <label className="ed-f"><span>진행 상태</span><select id="ed-status" value={d.status} onChange={set('status')}>{STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          {F({ k: 'statusRaw', label: '상태 메모', ph: '예: 12/15 촬영 예정' })}
          {F({ k: 'brands', label: '배정 브랜드 (· 로 구분)', wide: true, ph: 'rxme · 텐더가든 · 토코보' })}
          {F({ k: 'products', label: '배정 제품 (· 로 구분)', wide: true, ph: 'rxme 쥬베클 샷 크림 · 텐더가든 세럼미스트' })}
          {F({ k: 'rate', label: '1회 단가(원)', type: 'number' })}
          {F({ k: 'est', label: '예상 조회수', type: 'number' })}
          {F({ k: 'actual', label: '실조회수 (올라오면)', type: 'number', ph: '비워두면 예상치 사용' })}
          <label className="ed-f wide"><span>콘텐츠 형식</span><textarea id="ed-format" rows={2} value={d.format} onChange={set('format')} /></label>
          <label className="ed-f wide"><span>가이드라인·필수 장면</span><textarea id="ed-guideline" rows={3} value={d.guideline} onChange={set('guideline')} /></label>
        </div>
        {err && <p className="ed-err">{err}</p>}
        <div className="ed-a">
          {person && (confirmDel ? (
            <span className="ed-del">정말 삭제할까요? <button className="ed-b danger" disabled={busy} onClick={() => send('DELETE')}>삭제</button><button className="ed-b" onClick={() => setConfirmDel(false)}>취소</button></span>
          ) : (
            <button className="ed-b ghost-danger" onClick={() => setConfirmDel(true)}>삭제</button>
          ))}
          <span style={{ flex: 1 }} />
          <button className="ed-b" onClick={onClose} disabled={busy}>닫기</button>
          <button className="ed-b primary" disabled={busy || !d.name.trim()} onClick={() => send(person ? 'PATCH' : 'POST')}>{busy ? '저장 중…' : '저장'}</button>
        </div>
      </div>
    </div>
  )
}
