import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sessionFromRequest } from '@/lib/session-cookie'
import { OWM_CAMPAIGN_ASOF, OWM_CAMPAIGN_STORES } from '@/lib/owm-campaign-data'
import { applyOverlay, viewFor, type ViewOverlay } from '@/lib/owm-campaign'

export const dynamic = 'force-dynamic'

/** BP DB owm_campaign_views — 수집 스크립트(scripts/push-owm-views.mjs)가 채운다. 테이블이 없거나 실패하면 시트 기본값 */
async function loadOverlay(): Promise<ViewOverlay[]> {
  const url = process.env.BP_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.BP_SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return []
  const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
    .from('owm_campaign_views')
    .select('name, est, lo, hi, src, collected_at')
  if (error) {
    console.warn('owm_campaign_views:', error.message)
    return []
  }
  return (data ?? []) as ViewOverlay[]
}

export async function GET(req: Request) {
  const session = await sessionFromRequest(req)
  if (!session) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
  const overlay = await loadOverlay()
  const asof = overlay.reduce((a, o) => (o.collected_at && o.collected_at > a ? o.collected_at : a), '').slice(0, 10) || OWM_CAMPAIGN_ASOF
  return NextResponse.json(viewFor(session, applyOverlay(OWM_CAMPAIGN_STORES, overlay), asof))
}
