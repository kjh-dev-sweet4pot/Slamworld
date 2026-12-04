import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session-cookie'
import { OWM_CAMPAIGN_ASOF, OWM_CAMPAIGN_STORES } from '@/lib/owm-campaign-data'
import { viewFor } from '@/lib/owm-campaign'
import { loadCampaignFromDb } from '@/lib/owm-campaign-db'

export const dynamic = 'force-dynamic'

/** BP DB(owm_campaign_*)가 원본. 테이블이 없거나 비어 있으면 시트 스냅샷(owm-campaign-data.ts) */
export async function GET(req: Request) {
  const session = await sessionFromRequest(req)
  if (!session) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
  const db = await loadCampaignFromDb()
    // 검수 전 제품은 내부(full) 계정만 이미지·링크를 본다
  const catalog = (db?.catalog ?? []).map(c => (session.kind === 'full' || c.verified ? c : { ...c, image: null, url: null, note: '' }))
  return NextResponse.json({ ...viewFor(session, db?.stores ?? OWM_CAMPAIGN_STORES, db?.asof || OWM_CAMPAIGN_ASOF), catalog })
}
