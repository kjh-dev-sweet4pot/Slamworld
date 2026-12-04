'use client'

import { useState } from 'react'
import type { CatalogItem } from '@/lib/owm-campaign'

/** 브랜드별 진행 제품 검수 (full 계정). 「맞음」을 누르면 그 내용 그대로 확정 → 외부 계정에도 이미지·링크 노출 */
export default function ProductReview({ catalog, onSaved }: { catalog: CatalogItem[]; onSaved: () => void }) {
  const done = catalog.filter(c => c.verified).length
  return (
    <div className="card rv">
      <div className="rv-h">
        <b>제품 검수</b>
        <span className="sub" style={{ margin: 0 }}>남은 {catalog.length - done}개 · 확정한 제품은 이 목록에서 빠지고, 모두 확정하면 검수 칸이 사라져요</span>
      </div>
      {catalog.filter(c => !c.verified).map(c => <Row key={c.id} c={c} onSaved={onSaved} />)}
    </div>
  )
}

function Row({ c, onSaved }: { c: CatalogItem; onSaved: () => void }) {
  const [d, setD] = useState({ product: c.product, image: c.image ?? '', url: c.url ?? '', note: c.note })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const changed = d.product !== c.product || d.image !== (c.image ?? '') || d.url !== (c.url ?? '') || d.note !== c.note
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement>) => setD(v => ({ ...v, [k]: e.target.value }))

  async function save(verified: boolean) {
    setBusy(true)
    setErr('')
    try {
      const r = await fetch('/api/owm-campaign/products', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.id, ...d, verified }) })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || '저장하지 못했어요')
      onSaved()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`rv-row${c.verified && !changed ? ' ok' : ''}`}>
      <div className="rv-img">{d.image ? <img src={d.image} alt={`${c.brand} ${d.product}`} /> : <span>이미지 없음</span>}</div>
      <div className="rv-f">
        <div className="rv-t"><span className="br">{c.brand}</span>{c.verified && !changed ? <span className="pill s-fixed">확정</span> : <span className="pill s-nego">검수 대기</span>}</div>
        <label><span>제품명</span><input id={`rv-p-${c.id}`} value={d.product} onChange={set('product')} /></label>
        <label><span>이미지 주소</span><input id={`rv-i-${c.id}`} value={d.image} onChange={set('image')} placeholder="https://… (공식몰 제품 이미지 주소)" /></label>
        <label><span>공식 링크</span><input id={`rv-u-${c.id}`} value={d.url} onChange={set('url')} placeholder="https://…" />{d.url && <a href={d.url} target="_blank" rel="noreferrer">열기 ↗</a>}</label>
        <label><span>메모</span><input id={`rv-n-${c.id}`} value={d.note} onChange={set('note')} /></label>
        {err && <p className="ed-err">{err}</p>}
        <div className="rv-a">
          {c.verified && !changed ? (
            <button className="ed-b" disabled={busy} onClick={() => save(false)}>확정 취소</button>
          ) : (
            <>
              {changed && <button className="ed-b" disabled={busy} onClick={() => save(false)}>수정만 저장</button>}
              <button className="ed-b primary" disabled={busy || !d.product.trim()} onClick={() => save(true)}>{changed ? '수정해서 확정' : '맞음 · 확정'}</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
