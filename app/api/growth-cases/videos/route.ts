import { NextRequest, NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
import { createClient } from '@supabase/supabase-js'
import { GROWTH_CASES } from '@/lib/growth-cases'

export const dynamic = 'force-dynamic'

/** 게시물 고유 키 — 인스타 reel 코드, 샤오홍슈 note id, 단축 링크 코드 */
function keyOf(u: string): string | null {
  return (
    u.match(/\/(?:reel|p)\/([A-Za-z0-9_-]+)/)?.[1] ??
    u.match(/([0-9a-f]{24})/)?.[1] ??
    u.match(/xhslink\.(?:com|cn)\/o\/([A-Za-z0-9]+)/)?.[1] ??
    null
  )
}

/**
 * 성장 사례 레퍼런스 → BoardingPass에 저장된 원본 영상(content-originals) 1시간 signed URL.
 * 원본이 없는 레퍼런스는 빠짐(화면은 기존 링크로).  full = 전체, partner = 자기 브랜드만
 */
export async function GET(req: NextRequest) {
  const session = await sessionFromRequest(req)
  if (!session || (session.kind !== 'full' && session.kind !== 'partner')) return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 })
  // 회원사는 자기 브랜드 사례의 레퍼런스만
  const cases = session.kind === 'partner' ? GROWTH_CASES.filter(c => c.partner && c.partner === session.brand) : GROWTH_CASES
  const url = process.env.BP_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.BP_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return NextResponse.json({ error: 'BoardingPass 환경변수 없음' }, { status: 500 })
  const bp = createClient(url, key, { auth: { persistSession: false } })

  const refs = [...new Set(cases.flatMap(c => c.refs.map(r => r.url)))]
  const keys = [...new Set(refs.map(keyOf).filter((k): k is string => !!k))]
  if (!keys.length) return NextResponse.json({ videos: {} })

  const { data, error } = await bp
    .from('content_videos')
    .select('post_url, storage_path')
    .not('storage_path', 'is', null)
    .or(keys.map(k => `post_url.ilike.%${k}%`).join(','))
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const pathOfKey = new Map<string, string>()
  for (const v of data ?? []) {
    const k = keyOf(v.post_url as string)
    if (k && !pathOfKey.has(k)) pathOfKey.set(k, v.storage_path as string)
  }
  const paths = [...new Set(pathOfKey.values())]
  if (!paths.length) return NextResponse.json({ videos: {} })
  const { data: signed } = await bp.storage.from('content-originals').createSignedUrls(paths, 3600)
  const urlOfPath = new Map((signed ?? []).map(s => [s.path, s.signedUrl]))

  const videos: Record<string, string> = {}
  for (const r of refs) {
    const p = pathOfKey.get(keyOf(r) ?? '')
    const v = p && urlOfPath.get(p)
    if (v) videos[r] = v
  }
  return NextResponse.json({ videos })
}
