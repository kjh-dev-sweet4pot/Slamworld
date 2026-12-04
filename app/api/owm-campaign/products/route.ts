import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
import { bpAdmin } from '@/lib/owm-campaign-db'

export const dynamic = 'force-dynamic'

const str = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '')

/**
 * 브랜드별 진행 제품 검수 — full 계정만 (api-access FULL_ONLY).
 * PATCH { brand, product?, image?, url?, note?, verified? }  verified=true 면 검수 완료로 외부 계정에도 이미지·링크 노출
 */
export async function PATCH(req: Request) {
  if ((await sessionFromRequest(req))?.kind !== 'full') return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 })
  const db = bpAdmin()
  if (!db) return NextResponse.json({ error: 'DB 설정이 없습니다.' }, { status: 500 })
  const b = await req.json().catch(() => ({}))
  const brand = str(b.brand, 40)
  if (!brand) return NextResponse.json({ error: '브랜드가 없습니다.' }, { status: 400 })
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if ('product' in b) row.product = str(b.product, 200)
  if ('image' in b) row.image_url = str(b.image, 1000) || null
  if ('url' in b) row.url = str(b.url, 1000) || null
  if ('note' in b) row.note = str(b.note, 300)
  if ('verified' in b) {
    row.verified = !!b.verified
    row.verified_at = b.verified ? new Date().toISOString() : null
  }
  const { error } = await db.from('owm_campaign_products').update(row).eq('brand', brand)
  return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true })
}
