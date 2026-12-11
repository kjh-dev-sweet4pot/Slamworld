'use client'

import VisitMiniCal from './VisitMiniCal'
import { useEffect, useMemo, useState } from 'react'
import LoginGate from '@/components/LoginGate'
import { pickCat, SELLING_POINTS } from '@/lib/owm-campaign'
import type { CampaignStatus, CampaignView } from '@/lib/owm-campaign'
import EditDialog from './EditDialog'
import ProductReview from './ProductReview'
import './owm-campaign.css'

const ST: Record<CampaignStatus, [string, string]> = {
  fixed: ['확정 · 촬영 예정', 'var(--fixed)'],
  schedule: ['일정 조율', 'var(--sched)'],
  nego: ['협상 중', 'var(--nego)'],
  contact: ['컨택 중', 'var(--contact)'],
  recruit: ['모집 중', 'var(--recruit)'],
}
const KEYS = Object.keys(ST) as CampaignStatus[]
const won = (v: number) => (v >= 1e8 ? `${Math.floor(v / 1e8)}억 ${Math.round((v % 1e8) / 1e4).toLocaleString()}만` : `${Math.round(v / 1e4).toLocaleString()}만`)
const views = (v: number) => (v >= 1e4 ? `${(v / 1e4).toFixed(v >= 1e6 ? 0 : 1).replace(/\.0$/, '')}만` : v.toLocaleString())
const fol = (v: number) => (v >= 1e4 ? `${(v / 1e4).toFixed(v >= 1e5 ? 0 : 1).replace(/\.0$/, '')}만` : v ? `${Math.round(v / 1e3)}천` : '–')
const isLead = (tier: string) => /리드|메가/.test(tier)
const sum = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0)
const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`

const NOTE = 'M16 3c.4 2.4 1.9 4 4.5 4.3v3.2c-1.7 0-3.2-.5-4.5-1.4v6.4a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v3.3a2.4 2.4 0 1 0 1.5 2.2V3H16z'
const PLAT: Record<string, { label: string; bg: string; icon: React.ReactNode }> = {
  RED: { label: '샤오홍슈', bg: '#ff2442', icon: <b style={{ fontSize: 8.5, fontWeight: 800, color: '#fff', letterSpacing: '-.04em' }}>小红书</b> },
  Instagram: {
    label: '인스타그램',
    bg: 'linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888)',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="#fff" />
      </svg>
    ),
  },
  TikTok: { label: '틱톡', bg: '#111', icon: <svg width="10" height="11" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d={NOTE} /></svg> },
  Douyin: { label: '도우인', bg: 'linear-gradient(135deg,#25f4ee,#111 45%,#111 55%,#fe2c55)', icon: <svg width="10" height="11" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d={NOTE} /></svg> },
}

function Campaign() {
  const [spOpen, setSpOpen] = useState(false)
  useEffect(() => {
    if (!spOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSpOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [spOpen])
  const [data, setData] = useState<CampaignView | null>(null)
  const [error, setError] = useState('')
  const [cur, setCur] = useState('all')
  const [editing, setEditing] = useState<{ p: (CampaignView['stores'][number]['people'][number] & { store?: string }) | null } | null>(null)
  const [tick, setTick] = useState(0)
  const [shown, setShown] = useState(10)
  // 달력에서 이름을 누르면 표의 그 줄로 부드럽게 내려가 반짝임
  const focusRow = (p: { name: string; store: string }) => {
    setShown(n => Math.max(n, 999))
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`tr[data-row="${CSS.escape(`${p.store}|${p.name}`)}"]`)
      if (!el) return
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash')
    }, 60)
  }

  useEffect(() => {
    fetch('/api/owm-campaign', { cache: 'no-store' })
      .then(async r => (r.ok ? r.json() : Promise.reject(new Error((await r.json().catch(() => null))?.error ?? '불러오기 실패'))))
      .then((d: CampaignView) => {
        setData(d)
        if (tick) return
        let k = 'all'
        try {
          k = localStorage.getItem('owm-store') || 'all'
        } catch {}
        const h = decodeURIComponent(location.hash.slice(1))
        if (h) k = h
        setCur(d.stores.some(s => s.name === k) ? k : 'all')
      })
      .catch(e => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick])

  function pick(k: string) {
    setCur(k)
    setShown(10)
    try {
      localStorage.setItem('owm-store', k)
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const all = data?.stores ?? []
  const stores = cur === 'all' ? all : all.filter(s => s.name === cur)
  const ppl = useMemo(() => stores.flatMap(s => s.people.map(p => ({ ...p, store: s.name }))).sort((a, b) => Number(isLead(b.tier)) - Number(isLead(a.tier)) || b.est - a.est), [stores])

  if (error) return <div className="oc"><div className="wrap"><div className="card">{error}</div></div></div>
  if (!data) return <div className="oc"><div className="wrap"><div className="sub">불러오는 중…</div></div></div>

  const { showCost, showBrands, brand } = data
  const cost = sum(ppl, p => p.cost ?? 0)
  const est = sum(ppl, p => p.est), lo = sum(ppl, p => p.lo), hi = sum(ppl, p => p.hi)
  const storeEst = (s: (typeof all)[number]) => sum(s.people, p => p.est)
  const maxEst = Math.max(1, ...all.map(storeEst))
  const cnt = Object.fromEntries(KEYS.map(k => [k, ppl.filter(p => p.status === k).length])) as Record<CampaignStatus, number>

  const bm: Record<string, { v: number; n: number }> = {}
  if (showBrands) ppl.forEach(p => p.brands.forEach(b => { bm[b] ??= { v: 0, n: 0 }; bm[b].v += (p.cost ?? 0) / p.brands.length; bm[b].n++ }))
  if (showBrands && ppl.length) bm['옵티팜'] = { v: sum(ppl, p => p.rate ?? 0), n: ppl.length } // 전체 콘텐츠 노출 — 원가 합계에는 미포함
  const bl = Object.entries(bm).sort((a, b) => Number(b[0] === '옵티팜') - Number(a[0] === '옵티팜') || b[1].v - a[1].v)
  const cat = new Map<string, NonNullable<typeof data.catalog>>()
  for (const c of data.catalog ?? []) cat.set(c.brand.toLowerCase(), [...(cat.get(c.brand.toLowerCase()) ?? []), c])
  // 지금 보는 지점(또는 전체)의 배정 제품 — 브랜드별 진행 제품, 배정 인원 많은 순
  const pm = new Map<string, { key: string; brand: string; product: string; image: string | null; url: string | null; n: number }>()
  for (const p of ppl) for (const b of p.prodBrands ?? p.brands) {
    const cs = pickCat(cat.get(b.toLowerCase()), p.products, b)
    for (const c of cs?.length ? cs : [null]) {
      const key = c?.id ?? `${b}-none`
      const e = pm.get(key) ?? { key, brand: b, product: c?.product ?? '제품 확인 필요', image: c?.image ?? null, url: c?.url ?? null, n: 0 }
      e.n++
      pm.set(key, e)
    }
  }
  const prodList = [...pm.values()].sort((a, b) => b.n - a.n || a.brand.localeCompare(b.brand))
  const bmax = bl[0]?.[1].v || 1

  let no = 1
  const N = () => String(no++).padStart(2, '0')

  return (
    <div className="oc">
      <div className="wrap">
        <div className="top">
          <a className="back" href="/">← 홈</a>
          {brand && <span className="draft">{brand} 배정분만 표시</span>}
        </div>
        <header>
          <div className="eyebrow">OWM × BRANDSLAM · 2026.12</div>
          <h1>12월 OWM 지점별 인플루언서 캠페인</h1>
          <div className="sub">{all.length}개 지점 · 영미권·중화권·대만 · 12월 촬영·게시 · 매주 진행 상황 업데이트</div>
        </header>

        <div className="dl"><a className="ed-b" href={`/api/owm-campaign/xlsx${cur === 'all' ? '' : `?store=${encodeURIComponent(cur)}`}`}>⬇ 엑셀 다운로드 ({cur === 'all' ? '전체 지점' : cur})</a></div>
        <nav className="bar" aria-label="지점 선택">
          <div className="chips">
            {[['all', '전체 지점'], ...all.map(s => [s.name, s.name])].map(([k, l]) => (
              <button key={k} className="chip" aria-pressed={k === cur} onClick={() => pick(k)}>{l}</button>
            ))}
          </div>
        </nav>

        <section className="sec">
          <div><div className="eyebrow">{N()}</div><h2>{cur === 'all' ? '캠페인 규모' : `${cur} 인플루언서 리스트`}</h2></div>
          <div className="card">
            <div className={`top2${cur === 'all' ? '' : ' one'}`}>
              <div className="traffic">
                <div className="tl">12월 예상 조회수</div>
                <div className="tv">{views(est)}<small>회</small></div>
                <div className="tr"><span>예상 범위 <b>{views(lo)} ~ {views(hi)}회</b></span><span className="tr-s">인플루언서별 최근 게시물 실제 조회수 기준 · {md(data.viewsAsof)} 수집</span></div>
                {cur === 'all' && <div className="tw">
                  {all.map(s => (
                    <span key={s.name}><i style={{ width: `${Math.max(3, (storeEst(s) / maxEst) * 100)}%` }} /><em>{s.name}</em><b>{views(storeEst(s))}</b></span>
                  ))}
                </div>}
              </div>
              <aside className="plist">
                <div className="pl-h"><b>{cur === 'all' ? '배정 제품' : `${cur} 배정 제품`}</b><span>{prodList.length}종</span></div>
                <button type="button" className="sp-open" onClick={() => setSpOpen(true)}><span className="sp-ic" aria-hidden="true">!</span><span><b>제품별 필수 소구점</b><small>콘텐츠에 꼭 넣어야 할 메시지 {SELLING_POINTS.length}개 브랜드</small></span><em>보기 →</em></button>
                <div className="pl-b">
                  {prodList.map(x => (
                    <div key={x.key} className="pl-i">
                      {x.image ? <a className="thumb" href={x.url ?? x.image} target="_blank" rel="noreferrer"><img src={x.image} alt="" loading="lazy" /></a> : <span className="thumb none">?</span>}
                      <div className="pl-t">
                        <span className="br">{x.brand}</span>
                        {x.url ? <a href={x.url} target="_blank" rel="noreferrer">{x.product}</a> : <span>{x.product}</span>}
                      </div>
                      <span className="pl-n">{x.n}명</span>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
            <div className="kpis" style={{ ['--kc' as string]: showCost ? 4 : 3 }}>
              {showCost && (
                <div className="kpi"><div className="l">콘텐츠 원가{brand ? ` (${brand})` : ''}</div><div className="v">{won(cost)}<small>원</small></div><div className="n">{brand ? '배정된 인플루언서 단가 합계' : '브랜드가 각각 섭외할 때 드는 비용'}</div></div>
              )}
              <div className="kpi"><div className="l">인플루언서</div><div className="v">{ppl.length}<small>명</small></div><div className="n">진행 중 {ppl.filter(p => p.status !== 'recruit').length}명</div></div>
              <div className="kpi"><div className="l">팔로워 합계</div><div className="v">{fol(sum(ppl, p => p.followers))}</div><div className="n">틱톡 · 샤오홍슈 · 도우인 · 인스타</div></div>
              <div className="kpi"><div className="l">브랜드 노출</div><div className="v">{sum(ppl, p => p.brands.length)}<small>건</small></div><div className="n">인플루언서 1명당 최대 3개 브랜드</div></div>
            </div>
            <div className="status">
              <b style={{ fontSize: 13 }}>진행 상황</b>
              <div className="stack">{KEYS.filter(k => cnt[k]).map(k => <span key={k} style={{ flex: cnt[k], background: ST[k][1] }} title={`${ST[k][0]} ${cnt[k]}명`} />)}</div>
              <div className="legend">{KEYS.map(k => <span key={k}><i className="dot" style={{ background: ST[k][1] }} />{ST[k][0]} <b>{cnt[k]}</b>명</span>)}</div>
            </div>
            {!brand && (
              <div className="opti"><span className="tag">옵티팜</span><span>이번 캠페인 <b style={{ color: 'var(--fg)' }}>전체 콘텐츠</b>에 함께 노출</span></div>
            )}
          </div>
          {cur !== 'all' && stores[0] && (
            <div className="dir card"><b>{stores[0].name} 콘텐츠 방향</b> · {stores[0].region} · {stores[0].direction}</div>
          )}
        </section>

        {cur === 'all' && (
          <section className="sec">
            <div><div className="eyebrow">{N()}</div><h2>지점별 현황</h2><div className="sub">지점을 누르면 그 지점만 볼 수 있어요</div></div>
            <div className="stores">
              {all.map(s => {
                const lead = s.people.find(p => isLead(p.tier))
                return (
                  <button key={s.name} className="store" onClick={() => pick(s.name)}>
                    <div className="t"><b>{s.name}</b><span className="reg">{s.region.split('(')[0]}</span></div>
                    <div className="money">{views(storeEst(s))}<small>회 예상</small></div>
                    {showCost && <div className="cost">콘텐츠 원가 {won(sum(s.people, p => p.cost ?? 0))}원</div>}
                    <div className="lead">{lead ? `메가 · ${lead.name}` : '미들 중심'} · {s.people.length}명</div>
                    <div className="stack" style={{ height: 7 }}>
                      {KEYS.map(k => [k, s.people.filter(p => p.status === k).length] as const).filter(x => x[1]).map(([k, n]) => <span key={k} style={{ flex: n, background: ST[k][1] }} />)}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {data.canEdit && (data.catalog ?? []).some(c => !c.verified) && (
          <section className="sec">
            <div><div className="eyebrow">검수</div><h2>브랜드별 진행 제품</h2><div className="sub">내용이 맞으면 「맞음 · 확정」, 틀리면 고친 뒤 「수정해서 확정」. 확정하면 바로 표에 반영돼요</div></div>
            <ProductReview catalog={data.catalog!} onSaved={() => setTick(t => t + 1)} />
          </section>
        )}

        {showBrands && bl.length > 0 && (
          <section className="sec">
            <div><div className="eyebrow">{N()}</div><h2>브랜드별 콘텐츠 원가</h2></div>
            <div className="card"><div className="brands">
              {bl.map(([b, x]) => (
                <div key={b} className="brow"><b>{b}</b><div className="btrack"><span style={{ width: `${(x.v / bmax) * 100}%` }} /></div><span className="num"><b>{won(x.v)}원</b> · {x.n}명</span></div>
              ))}
            </div></div>
          </section>
        )}

        <section className="sec">
          <div className="sec-h">
            <div><div className="eyebrow">{N()}</div><h2>{cur === 'all' ? '배정 인플루언서 전체' : `${cur} 배정 인플루언서`}</h2></div>
          </div>
          <div className="inf-lay"><VisitMiniCal store={cur} people={ppl.map(p => ({ name: p.name, store: p.store, url: p.url }))} onPick={focusRow} /><div className="card"><div className="tblwrap"><table>
            <thead><tr>
              <th>지점</th><th>인플루언서 정보</th><th className="r">12월 예상 조회수</th><th>진행 상태</th><th>배정 제품</th><th>콘텐츠 형식</th>
            </tr></thead>
            <tbody>
              {ppl.slice(0, shown).map(p => (
                <tr key={`${p.store}|${p.name}`} data-row={`${p.store}|${p.name}`}>
                  <td style={{ whiteSpace: 'nowrap' }}>{p.store}</td>
                  <td className="who">
                    <div className={`who-c${p.avatar ? '' : ' empty'}`}>
                      {p.avatar ? <img className="who-p" src={p.avatar} alt="" loading="lazy" /> : <span className="who-p none">{p.name.slice(0, 1)}</span>}
                      {p.url && <a className="who-l" href={p.url} target="_blank" rel="noreferrer" aria-label={`${p.name} 프로필 열기`} title="프로필 열기" />}
                      <span className={`who-t ${isLead(p.tier) ? 'lead' : ''}`}>{p.tier}</span>
                      {PLAT[p.platform] && <i className="who-pf" title={PLAT[p.platform].label} style={{ background: PLAT[p.platform].bg, width: p.platform === 'RED' ? 30 : 20 }}>{PLAT[p.platform].icon}</i>}
                      {p.url ? <a className="who-n" href={p.url} target="_blank" rel="noreferrer" title="프로필 열기">{p.name} <span aria-hidden>↗</span></a> : <b className="who-n">{p.name}</b>}
                      {data.canEdit && <button className="who-e" title="수정" aria-label={`${p.name} 수정`} onClick={() => setEditing({ p })}>✎</button>}
                    </div>
                    <div className="who-s">{p.region || '–'} · {PLAT[p.platform]?.label ?? (p.platform || '–')}<br />팔로워 <b>{fol(p.followers)}</b></div>
                  </td>
                  <td className="num r" title={p.src}>
                    <b className="ev">{p.est ? `${views(p.est)}회` : '미정'}</b>
                    {p.est > 0 && <div className="tier">{p.actual != null ? '실조회수' : `${views(p.lo)}~${views(p.hi)} · ${/추정/.test(p.src) ? '팔로워 기반 추정' : /직접/.test(p.src) ? '직접 입력' : '실측 기반'}`}</div>}
                  </td>
                  <td><span className={`pill s-${p.status}`}>{ST[p.status][0]}</span>{p.statusRaw && p.status !== 'nego' && <div className="tier" style={{ marginTop: 3 }}>{p.statusRaw}</div>}</td>
                  <td className="prod">{(p.prodBrands ?? p.brands).flatMap(b => {
                    const cs = pickCat(cat.get(b.toLowerCase()), p.products, b)
                    const fallback = (p.products ?? '').split(/\s*·\s*/).find(x => x.toLowerCase().startsWith(b.toLowerCase()))?.slice(b.length).trim() || '제품 확인 필요'
                    return (cs?.length ? cs : [null]).map((c, i) => (
                      <div key={`${b}-${i}`} className="pi">
                        {c?.image ? (
                          <a className="thumb" href={c.url ?? c.image} target="_blank" rel="noreferrer" title={`${b} ${c.product}`}><img src={c.image} alt="" loading="lazy" /></a>
                        ) : <span className="thumb none" title={c?.note || '이미지 확인 필요'}>?</span>}
                        <span className="br">{b}</span>
                        {c?.url ? <a href={c.url} target="_blank" rel="noreferrer">{c.product}</a> : <span>{c?.product || fallback}</span>}
                      </div>
                    ))
                  })}</td>
                  <td className="fmt"><div>{p.format}</div>{p.guideline && <div className="gl"><div className="gl-h">필수 장면</div><div>{p.guideline}</div></div>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          {ppl.length > shown && (
            <div className="more"><button className="ed-b" onClick={() => setShown(n => n + 10)}>더보기 ({Math.min(10, ppl.length - shown)}명 더 · {shown}/{ppl.length})</button></div>
          )}</div></div>
        </section>

      </div>
      {editing && (
        <EditDialog
          person={editing.p}
          stores={all.map(s => s.name)}
          defaultStore={cur === 'all' ? all[0]?.name ?? '' : cur}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); setTick(t => t + 1) }}
        />
      )}
      {spOpen && (
        <div className="sp-bg" role="dialog" aria-modal="true" aria-label="제품별 필수 소구점" onClick={() => setSpOpen(false)}>
          <div className="sp-panel" onClick={e => e.stopPropagation()}>
            <div className="sp-h"><div><div className="eyebrow">MUST SAY</div><h3>제품별 필수 소구점</h3></div><button type="button" className="ed-b" onClick={() => setSpOpen(false)}>닫기</button></div>
            <div className="sub" style={{ margin: '0 0 12px' }}>콘텐츠에 꼭 들어가야 하는 메시지예요</div>
            {SELLING_POINTS.filter(sp => !brand || sp.brand.toLowerCase() === brand.toLowerCase()).map(sp => {
              const cs = (data.catalog ?? []).filter(c => c.brand.toLowerCase() === sp.brand.toLowerCase())
              // 소구점 제품과 맞는 카탈로그 사진만 (예: rxme → 레티포어, 리포데이 → 우먼플러스·글로우핏)
              const key = sp.key.toLowerCase()
              const hit = cs.filter(c => c.image && (`${c.product} ${c.note ?? ''}`).toLowerCase().includes(key))
              const imgs = (hit.length ? hit : cs.filter(c => c.image).slice(0, 1)).map(c => ({ src: c.image!, url: c.url }))
              return (
                <div key={sp.brand} className="sp-i">
                  <div className="sp-imgs">{imgs.length ? imgs.map(m => <a key={m.src} href={m.url ?? m.src} target="_blank" rel="noreferrer"><img className="sp-img" src={m.src} alt={sp.product} loading="lazy" /></a>) : <span className="sp-img none">?</span>}</div>
                  <div>
                    <div className="sp-t"><span className="br">{sp.brand}</span><b>{sp.product}</b></div>
                    <ul>{sp.points.map((t, i) => <li key={i} className={t.startsWith('(참고)') ? 'ref' : undefined}>{t}</li>)}</ul>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default function OwmCampaignPage() {
  return (
    <LoginGate>
      <Campaign />
    </LoginGate>
  )
}
