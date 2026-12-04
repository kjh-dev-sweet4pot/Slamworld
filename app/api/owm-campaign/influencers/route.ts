import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
import { bpAdmin, toRow } from '@/lib/owm-campaign-db'

export const dynamic = 'force-dynamic'

/**
 * /owm-campaign 인플루언서 수정·추가·삭제 — full 계정만 (api-access FULL_ONLY).
 *  POST { store, name, ... }   추가
 *  PATCH { id, ...바꿀 칸 }    수정
 *  DELETE ?id=                 삭제
 */
async function guard(req: Request) {
  const s = await sessionFromRequest(req)
  if (s?.kind !== 'full') return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 })
  const db = bpAdmin()
  if (!db) return NextResponse.json({ error: 'DB 설정이 없습니다.' }, { status: 500 })
  return db
}
const fail = (e: { message: string }) => NextResponse.json({ error: e.message }, { status: 400 })

export async function POST(req: Request) {
  const db = await guard(req)
  if (db instanceof NextResponse) return db
  const b = await req.json().catch(() => ({}))
  const row = toRow(b)
  if (!row.store || !row.name) return NextResponse.json({ error: '지점과 이름은 꼭 적어 주세요.' }, { status: 422 })
  const { data, error } = await db.from('owm_campaign_influencers').insert({ ...row, sort: 999 }).select('id').single()
  return error ? fail(error) : NextResponse.json(data)
}

export async function PATCH(req: Request) {
  const db = await guard(req)
  if (db instanceof NextResponse) return db
  const b = await req.json().catch(() => ({}))
  if (typeof b.id !== 'string') return NextResponse.json({ error: 'id가 없습니다.' }, { status: 400 })
  const { error } = await db.from('owm_campaign_influencers').update(toRow(b)).eq('id', b.id)
  return error ? fail(error) : NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const db = await guard(req)
  if (db instanceof NextResponse) return db
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id가 없습니다.' }, { status: 400 })
  const { error } = await db.from('owm_campaign_influencers').delete().eq('id', id)
  return error ? fail(error) : NextResponse.json({ ok: true })
}
