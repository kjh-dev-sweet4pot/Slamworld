import type { CampaignStore } from './owm-campaign'

/**
 * OWM 12월 지점별 인플루언서 캠페인 — 구글시트 스냅샷 (12/4).
 * 서버 전용: 단가(cost)가 들어 있어 클라이언트 번들에 실리면 안 된다.
 * 예상 조회수(est/lo/hi/src)는 기본값이고, BP DB owm_campaign_views 에 수집값이 있으면 그것으로 덮어쓴다.
 */
export const OWM_CAMPAIGN_ASOF = '2026-12-04'

export const OWM_CAMPAIGN_STORES: CampaignStore[] = [
 {
  "name": "명동 플래그십",
  "region": "메가 1 + 미들 이하 5",
  "direction": "연말 약사 추천·피부 고민 상담 (샤오홍슈·도우인)",
  "people": [
   {
    "tier": "리드(메가)",
    "name": "중화권 메가 (후보 3~4명 중 최종 1명)",
    "region": "중화",
    "platform": "Douyin",
    "followers": 0,
    "status": "contact",
    "statusRaw": "후보 컨택 중 (회신 대기중)",
    "brands": [
     "rxme",
     "토코보",
     "스킨스탠다드"
    ],
    "format": "약사 출연 베스트 아이템 선정 리스트",
    "cost": 15750000,
    "est": 0,
    "lo": 0,
    "hi": 0,
    "src": "인플루언서 미정"
   },
   {
    "tier": "미들",
    "name": "敏珠在首尔",
    "region": "중화",
    "platform": "RED",
    "followers": 101000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "스킨스탠다드",
     "유이크"
    ],
    "format": "연말 한국 방문 선물 구매 브이로그",
    "cost": 4500000,
    "est": 13719,
    "lo": 2823,
    "hi": 17835,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/565151199eb578461e4fd582?m_source=pwa&channel_type=explore_feed&parent_page_channel_type=web_user_board&xsec_token=AB7rOLKzUVvm8TQrmYDI3T3IgAymB2dFlgYO7AgT_LQIw=&xsec_source=pc_feed"
   },
   {
    "tier": "미들 이하",
    "name": "一只大尚尚",
    "region": "중화",
    "platform": "RED",
    "followers": 62000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "리포데이",
     "유이크"
    ],
    "format": "연말 한국 방문 선물 구매 브이로그",
    "cost": 3900000,
    "est": 34705,
    "lo": 7302,
    "hi": 45116,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5c1a7d87000000000700ffa1?xsec_token=ABV5X2w_KvpLErXnGSBApMB6GRZ42xkc4oFedqY_cIB1o=&xsec_source=pc_user"
   },
   {
    "tier": "미들 이하",
    "name": "歪歪🍊",
    "region": "중화",
    "platform": "RED",
    "followers": 12000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "자기관리에 진심인 왕홍의 피부 고민 상담·매장 방문",
    "cost": 2100000,
    "est": 25029,
    "lo": 2198,
    "hi": 32538,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5e5a8e590000000001000a62?xsec_token=YBnQqaHuJoQ8uz3OOSWaziFCXwbtgKrRdDdIbaowFfYj8=&xsec_source=app_share&xhsshare=CopyLink&shareRedId=N0s3QTtKOUI2NzUyOTgwNjY0OTc0Rjw7&apptime=1791207604&share_id=4e2038398fc94d5c87c9d3a3a961cc9f"
   },
   {
    "tier": "미들 이하",
    "name": "小冉milimilimalihong",
    "region": "중화",
    "platform": "RED",
    "followers": 0,
    "status": "schedule",
    "statusRaw": "12월 항시 가능",
    "brands": [
     "텐더가든",
     "유이크",
     "가쉬"
    ],
    "format": "명동 쇼핑리스트 공유 유도",
    "cost": 900000,
    "est": 14841,
    "lo": 1928,
    "hi": 19293,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5beec1c10009f00001526ced"
   },
   {
    "tier": "미들 이하",
    "name": "宋元宵",
    "region": "중화",
    "platform": "RED",
    "followers": 0,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "스킨스탠다드"
    ],
    "format": "한국 유학생이 알려주는 한국인들이 몰래쓰는 더마 화장품 한국에서 구매할수있는제품으로 저장 유도형",
    "cost": 960000,
    "est": 7492,
    "lo": 1294,
    "hi": 9740,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5fdca74e000000000100b583?xsec_token=ABp5pUCWVOpsfPbOu4k0T-qQqhaQs9MK_EH0W0MHHUfC8=&xsec_source=pc_user"
   },
   {
    "tier": "미들 이하",
    "name": "小美跑了",
    "region": "중화",
    "platform": "RED",
    "followers": 0,
    "status": "schedule",
    "statusRaw": "12월 항시 가능",
    "brands": [
     "텐더가든",
     "유이크",
     "가쉬"
    ],
    "format": "한중커플 데이트 브이로그 · 매장 방문 디바이스 체험 통해 더마 제품 노출",
    "cost": 2400000,
    "est": 79826,
    "lo": 32798,
    "hi": 103774,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/639035aa000000001f01666f?xsec_token=ABDj-Gqawd8hhbnOhbeD4qahxSoo8HVb7JTv-Xv6YXvhM=&xsec_source=pc_search"
   }
  ]
 },
 {
  "name": "명동 센트럴",
  "region": "메가 1(朴孝涟",
  "direction": "지민·박창환 약사 출연 콘텐츠에 참여, 약사 상담 → 추천 → 구매",
  "people": [
   {
    "tier": "메가",
    "name": "朴孝涟",
    "region": "중화",
    "platform": "RED",
    "followers": 103000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 트렌디한 K-뷰티 체험 및 필수 구매템 추천",
    "cost": 9000000,
    "est": 9437,
    "lo": 2746,
    "hi": 12268,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/63a21c5f00000000260103ad?xsec_token=ABsPHTVo69k3IbMR0fMmGmKuvCz58VGS-5gVu_Fa6AGY0=&xsec_source=pc_user"
   },
   {
    "tier": "미들 이하",
    "name": "原原🌼",
    "region": "중화",
    "platform": "RED",
    "followers": 12000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "스킨스탠다드"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 예비맘의 연말 가족 선물 추천",
    "cost": 2100000,
    "est": 3477,
    "lo": 632,
    "hi": 4520,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5e80d8560000000001003745?xsec_token=ABAp3jyefGpwYONpb-LvmxJDN95kRI7l6GcF5ZZHlt0FI=&xsec_source=pc_search"
   },
   {
    "tier": "미들 이하",
    "name": "CICI-lei",
    "region": "중화",
    "platform": "RED",
    "followers": 53000,
    "status": "schedule",
    "statusRaw": "12월 10일 가능",
    "brands": [
     "rxme",
     "텐더가든",
     "토코보"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 박사 유학생의 K-웰니스 케어",
    "cost": 3600000,
    "est": 40905,
    "lo": 12805,
    "hi": 53176,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5cecfcc60000000012005692?xhsshare=CopyLink&appuid=5cecfcc60000000012005692&apptime=1703325012"
   },
   {
    "tier": "미들 이하",
    "name": "盐盐子",
    "region": "중화",
    "platform": "RED",
    "followers": 5000,
    "status": "nego",
    "statusRaw": "12월 주말 전부 가능 (가격 협의중)",
    "brands": [
     "텐더가든",
     "토코보",
     "스킨스탠다드"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 연말 귀국 전 필수 쇼핑템·신년 선물",
    "cost": 1350000,
    "est": 50101,
    "lo": 12108,
    "hi": 65131,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/58c4cdec7fc5b83453c59fbc?xsec_token=AB710jju4qS5Kja3gK_puTceSXFkRILvcUBaUPXszlWZk=&xsec_source=pc_search"
   }
  ]
 },
 {
  "name": "종각",
  "region": "메가 1(jeb_bi",
  "direction": "지민·박창환 약사 출연 콘텐츠에 참여, 약사 상담 → 추천 → 구매",
  "people": [
   {
    "tier": "메가",
    "name": "jeb_bi",
    "region": "영미",
    "platform": "TikTok",
    "followers": 114000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "텐더가든",
     "토코보"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 성분 고관여 OWM 탐방 리뷰",
    "cost": 12150000,
    "est": 75600,
    "lo": 9155,
    "hi": 863750,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@jeb_bi?_r=1&_t=ZS-9BX9R4nTK7S"
   },
   {
    "tier": "미들 이하",
    "name": "宋当当",
    "region": "중화",
    "platform": "RED",
    "followers": 61000,
    "status": "fixed",
    "statusRaw": "12/15 촬영 예정",
    "brands": [
     "텐더가든",
     "토코보",
     "유이크"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 애프터케어 약사 추천",
    "cost": 4200000,
    "est": 122512,
    "lo": 23019,
    "hi": 159266,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/67faa1d5000000000d00bb0f?xsec_token=ABVlfhq-AdSX91cpf_RKn2XVS8hOYIELHPCQvrRCBS-Ds%3D&xsec_source=pc_search"
   },
   {
    "tier": "미들 이하",
    "name": "韩国欧尼空空",
    "region": "중화",
    "platform": "RED",
    "followers": 25000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격) (회신 대기중)",
    "brands": [
     "rxme",
     "텐더가든",
     "토코보"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 현직 승무원의 약사 추천 케어템 체험",
    "cost": 1800000,
    "est": 8585,
    "lo": 2693,
    "hi": 11160,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5f157c2e0000000001001596?xsec_token=AB4Rb358ZrjEY9AKQSRqkfU-y7dofEN7KwdAeLe94WbTI%3D&xsec_source=pc_search"
   },
   {
    "tier": "미들 이하",
    "name": "问问小猪波",
    "region": "중화",
    "platform": "RED",
    "followers": 32000,
    "status": "schedule",
    "statusRaw": "12월 10일 이후 가능",
    "brands": [
     "텐더가든",
     "토코보",
     "스킨스탠다드"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 귀국 전 가족 선물 추천리스트",
    "cost": 2250000,
    "est": 22359,
    "lo": 8754,
    "hi": 29067,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5b057cbde8ac2b4baf54f135?xsec_token=ABi81gk97jGMkdsGuTh80Pjr84Zk8Q_3OhjeLMbCfF4E8=&xsec_source=pc_user"
   },
   {
    "tier": "미들 이하",
    "name": "糯米小羊",
    "region": "중화",
    "platform": "RED",
    "followers": 6000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "유이크",
     "가쉬"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 관리에 진심인 여자의 K-웰니스 추천 아이템",
    "cost": 870000,
    "est": 8144,
    "lo": 1878,
    "hi": 10587,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5c8f8f0a000000001601ba9a?xsec_token=ABFkcQPk4Y_yYsj9rpkcNoWQ6YHruN6y-7xPdi6NSfZuY=&xsec_source=pc_user"
   },
   {
    "tier": "미들 이하",
    "name": "모집 중",
    "region": "중화",
    "platform": "",
    "followers": 0,
    "status": "recruit",
    "statusRaw": "",
    "brands": [
     "rxme",
     "스킨스탠다드",
     "유이크"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 연말 귀국 전 필수 쇼핑템·신년 선물",
    "cost": 0,
    "est": 0,
    "lo": 0,
    "hi": 0,
    "src": "인플루언서 미정"
   }
  ]
 },
 {
  "name": "신사",
  "region": "영미권(+중화 피부과 방문 2명)",
  "direction": "피부과 연계 · 시술 후 애프터케어를 OWM 약사가 추천",
  "people": [
   {
    "tier": "리드(메가·고관여)",
    "name": "안나 (@annainseoul)",
    "region": "영미",
    "platform": "TikTok",
    "followers": 2100000,
    "status": "schedule",
    "statusRaw": "12월 4일 -12월22일  촬영 가능 시기 논의중",
    "brands": [
     "rxme",
     "리포데이",
     "스킨스탠다드"
    ],
    "format": "스토리텔링 브이로그 (50~60초) · 피부 고민 고백 → 피부과 → OWM 애프터케어 리뷰",
    "cost": 18225000,
    "est": 17500,
    "lo": 11550,
    "hi": 39725,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@annainseoul"
   },
   {
    "tier": "파워 미들",
    "name": "kelly.coreana",
    "region": "남미",
    "platform": "TikTok",
    "followers": 483000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "텐더가든",
     "스킨스탠다드"
    ],
    "format": "정보형 팁 숏폼 (남미 언어) · 피부과 후 꼭 들를 OWM 소개 · 저장 유도",
    "cost": 14175000,
    "est": 61750,
    "lo": 29500,
    "hi": 209600,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@kelly.coreana"
   },
   {
    "tier": "미들 이하",
    "name": "yishengmuxia",
    "region": "중화",
    "platform": "Douyin",
    "followers": 615000,
    "status": "fixed",
    "statusRaw": "12/4 10시 촬영 예정",
    "brands": [
     "rxme",
     "텐더가든",
     "스킨스탠다드"
    ],
    "format": "피부과 연계 브이로그 · 시술 후 OWM 약사 상담·애프터케어",
    "cost": 1200000,
    "est": 182112,
    "lo": 91056,
    "hi": 364223,
    "src": "수집 불가 → 팔로워 × 동일 캠페인 평균 비율 추정",
    "url": "https://v.douyin.com/i2V5YXJy/"
   },
   {
    "tier": "미들 이하",
    "name": "qianningshangwu",
    "region": "중화",
    "platform": "Douyin",
    "followers": 1129000,
    "status": "fixed",
    "statusRaw": "12/4 10시 촬영 예정",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "피부과 연계 브이로그 · 시술 후 OWM 약사 추천 애프터케어",
    "cost": 1800000,
    "est": 334316,
    "lo": 167158,
    "hi": 668631,
    "src": "수집 불가 → 팔로워 × 동일 캠페인 평균 비율 추정",
    "url": "https://v.douyin.com/JselDd18Jxk/"
   },
   {
    "tier": "미들 이하",
    "name": "nastyadanko",
    "region": "영미",
    "platform": "Instagram",
    "followers": 65000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "텐더가든",
     "리포데이"
    ],
    "format": "모델 비주얼 브이로그 · 피부과 방문 → OWM 애프터케어",
    "cost": 1012500,
    "est": 10276,
    "lo": 7907,
    "hi": 35696,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://www.instagram.com/nastyadanko"
   }
  ]
 },
 {
  "name": "성수",
  "region": "영미권",
  "direction": "피부과 연계 · 성수 팝업 투어 중 들른 약국에서 약사가 소개하는 제품",
  "people": [
   {
    "tier": "파워 미들",
    "name": "제스 (@jesskincare96)",
    "region": "영미",
    "platform": "TikTok",
    "followers": 167000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "직장 브이로그 (50초) · K-뷰티 마케터의 OWM 시장조사, 업무 루틴 속 제품 노출",
    "cost": 4050000,
    "est": 42550,
    "lo": 9637,
    "hi": 197050,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@jesskincare96"
   },
   {
    "tier": "파워 미들",
    "name": "mimi.alxt",
    "region": "영미",
    "platform": "TikTok",
    "followers": 580000,
    "status": "schedule",
    "statusRaw": "12월 22일까지 방문가능",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "성수 쇼핑 팁 브이로그 · 유학생 핫플 투어 중 OWM 방문",
    "cost": 5467500,
    "est": 9266,
    "lo": 5620,
    "hi": 27150,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@mimi.alxt"
   },
   {
    "tier": "미들 이하",
    "name": "ssoul_korean",
    "region": "영미",
    "platform": "Instagram",
    "followers": 18000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "정보·저장 유도형 숏폼 · 성수 OWM에서 살 제품 추천",
    "cost": 1800000,
    "est": 45850,
    "lo": 1664,
    "hi": 107650,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@ssoul_korean"
   },
   {
    "tier": "미들 이하",
    "name": "韩国安智慧jeehye🦄",
    "region": "중화",
    "platform": "RED",
    "followers": 38000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "rxme",
     "텐더가든",
     "리포데이"
    ],
    "format": "전직 케이팝 아이돌의 귀국 전 필수 겨울철 피부관리 쇼핑템·신년 선물",
    "cost": 1050000,
    "est": 6571,
    "lo": 1115,
    "hi": 8542,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/64476a9b0000000010027373?xsec_token=AB1NMoefjiFVeFNMbc0s2MidDQu9Lgw61dkoE4KLIHf-Q=&xsec_source=pc_user"
   },
   {
    "tier": "미들 이하",
    "name": "沐颜爱护肤",
    "region": "중화",
    "platform": "RED",
    "followers": 117000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "화장품 전문가의 뷰티형 약국 필수 쇼핑템·신년 선물·겨울철 피부관리",
    "cost": 1800000,
    "est": 25006,
    "lo": 5113,
    "hi": 32508,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/585e9d9582ec3937ae6727d8?xhsshare=CopyLink&appuid=5a56bb37e8ac2b7b0382523b&apptime=1653034293"
   },
   {
    "tier": "미들 이하",
    "name": "小饭团子",
    "region": "중화",
    "platform": "RED",
    "followers": 24000,
    "status": "schedule",
    "statusRaw": "12월 항시 가능",
    "brands": [
     "rxme",
     "스킨스탠다드",
     "유이크"
    ],
    "format": "지민·박창환 약사 출연 콘텐츠 참여 · 연말 귀국 전 필수 쇼핑템·신년 선물",
    "cost": 900000,
    "est": 4666,
    "lo": 910,
    "hi": 6066,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5b3a4f0111be104c5c141462?xsec_token=ABBeSdaA6JlHqvqdePTQggoL6tIOMGYoW9EwKWdt2DfuM=&xsec_source=pc_search"
   },
   {
    "tier": "미들 이하",
    "name": "心不嗯",
    "region": "중화",
    "platform": "RED",
    "followers": 31000,
    "status": "schedule",
    "statusRaw": "가능날짜 12/19-20 12/26-27",
    "brands": [
     "텐더가든",
     "리포데이",
     "스킨스탠다드"
    ],
    "format": "자기관리에 진심인 여자의 연말에 준비하는 신년 대비 스킨케어 쇼핑",
    "cost": 1200000,
    "est": 35776,
    "lo": 11757,
    "hi": 46509,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/5aa74bc5e8ac2b47c0ee85b3"
   }
  ]
 },
 {
  "name": "북촌",
  "region": "영미권",
  "direction": "관광지와 어울리는 일상·관리 콘텐츠, 관광 동선 속 약국 방문",
  "people": [
   {
    "tier": "리드(메가)",
    "name": "아나스타샤 (@nastya.jung)",
    "region": "영미",
    "platform": "TikTok",
    "followers": 1300000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "텐더가든",
     "리포데이"
    ],
    "format": "가족 관광 브이로그 · OWM 약사 1:1 상담 → 홈케어 · 저장 유도 엔딩",
    "cost": 22275000,
    "est": 148450,
    "lo": 45775,
    "hi": 982200,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@nastya.jung"
   },
   {
    "tier": "미들 이하",
    "name": "@belinda.fashionista",
    "region": "영미",
    "platform": "Instagram",
    "followers": 15000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "텐더가든",
     "스킨스탠다드"
    ],
    "format": "가족 여행 브이로그 · 경복궁 동선 속 OWM 상담·구매·홈케어",
    "cost": 450000,
    "est": 4626,
    "lo": 3425,
    "hi": 184451,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://www.instagram.com/belinda.fashionista?hvrq=cDYxaXZrdnlucHg4"
   },
   {
    "tier": "미들 이하",
    "name": "@songhtll_",
    "region": "영미",
    "platform": "Instagram",
    "followers": 78000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "코스 추천형 숏폼 · Korea Glow Up 코스 속 OWM 방문",
    "cost": 1215000,
    "est": 13850,
    "lo": 6751,
    "hi": 395925,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@songhtll_"
   },
   {
    "tier": "미들 이하",
    "name": "vikawilwer",
    "region": "영미",
    "platform": "Instagram",
    "followers": 38000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "북촌 감성 스팟 팁 브이로그 · 관광 동선 속 OWM 방문",
    "cost": 1620000,
    "est": 48541,
    "lo": 29864,
    "hi": 544277,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://instagram.com/vikawilwer?xtok=dmZjeDgxNGNwbXRm"
   },
   {
    "tier": "파워 미들",
    "name": "korean_with_jae",
    "region": "영미",
    "platform": "Instagram",
    "followers": 126000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "텐더가든",
     "리포데이",
     "스킨스탠다드"
    ],
    "format": "데이트 코스 정보형 숏폼 · 저장 유도 · OWM 제품 소개",
    "cost": 1350000,
    "est": 37631,
    "lo": 13102,
    "hi": 188738,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://www.instagram.com/korean_with_jae/reels/"
   }
  ]
 },
 {
  "name": "이태원",
  "region": "영미권",
  "direction": "한국에 사는 외국인의 일상 속 약사 상담",
  "people": [
   {
    "tier": "리드(메가)",
    "name": "라나 (@lana23.11)",
    "region": "영미",
    "platform": "TikTok",
    "followers": 1200000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "텐더가든",
     "토코보",
     "스킨스탠다드"
    ],
    "format": "모델 POV 브이로그 · 이태원·한남 쇼핑 중 OWM 상담 → 저녁 홈케어",
    "cost": 12150000,
    "est": 15900,
    "lo": 10525,
    "hi": 82725,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@lana23.11"
   },
   {
    "tier": "미들 이하",
    "name": "vinstarring",
    "region": "영미",
    "platform": "TikTok",
    "followers": 13000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "토코보",
     "리포데이"
    ],
    "format": "쇼핑 루트 정보형 숏폼 · 이태원·한남 루트 속 OWM 방문",
    "cost": 600000,
    "est": 4179,
    "lo": 1214,
    "hi": 20998,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@vinstarring"
   },
   {
    "tier": "미들 이하",
    "name": "kavyeay",
    "region": "영미",
    "platform": "TikTok",
    "followers": 15000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "텐더가든",
     "리포데이"
    ],
    "format": "패션 인플 쇼핑 브이로그 · 이태원·한남 쇼핑 중 OWM 방문",
    "cost": 540000,
    "est": 1672,
    "lo": 1171,
    "hi": 4441,
    "src": "틱톡 최근 12개 영상 조회수 중간값",
    "url": "https://www.tiktok.com/@kavyeay"
   },
   {
    "tier": "미들 이하",
    "name": "jlnney",
    "region": "영미",
    "platform": "Instagram",
    "followers": 20000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "시장조사 브이로그 · 패션 브랜드 운영자의 이태원·한남 탐방 속 OWM",
    "cost": 1800000,
    "est": 5922,
    "lo": 2961,
    "hi": 11845,
    "src": "수집 불가 → 팔로워 × 동일 캠페인 평균 비율 추정",
    "url": "https://www.instagram.com/jlnney?obrf=MXJtM3YxajM2cW52OQ=="
   },
   {
    "tier": "미들 이하",
    "name": "zuzia_sowinska",
    "region": "영미",
    "platform": "Instagram",
    "followers": 20000,
    "status": "nego",
    "statusRaw": "협상 중",
    "brands": [
     "rxme",
     "텐더가든",
     "스킨스탠다드"
    ],
    "format": "국제커플 데이트 브이로그 · 이태원·한남 데이트 코스 속 OWM",
    "cost": 480000,
    "est": 5894,
    "lo": 4763,
    "hi": 10504,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://instagram.com/zuzia_sowinska?xtok=YTFrM29zNTF5dTBz"
   },
   {
    "tier": "미들 이하",
    "name": "水原",
    "region": "중화",
    "platform": "RED",
    "followers": 44000,
    "status": "schedule",
    "statusRaw": "12월 7일 가능",
    "brands": [
     "텐더가든",
     "리포데이",
     "가쉬"
    ],
    "format": "한남·이태원의 트렌디 스팟 및 K-뷰티 체험 및 필수 구매템 추천 콘텐츠.",
    "cost": 3000000,
    "est": 13075,
    "lo": 2295,
    "hi": 16998,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/53f16f55b4c4d63eb2f5b442?xsec_token=ABm1_mNCcwXGsZp621tK7theFeORS77dGJO16HPFOxiQg%3D&xsec_source=pc_search"
   },
   {
    "tier": "미들 이하",
    "name": "김금길 金金吉",
    "region": "중화",
    "platform": "RED",
    "followers": 23000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "유이크"
    ],
    "format": "한국인이 알려주는 트렌디 스타일 K-뷰티 체험 및 필수 구매템 추천 콘텐츠.",
    "cost": 960000,
    "est": 3997,
    "lo": 889,
    "hi": 5196,
    "src": "샤오홍슈 공식 광고 데이터(蒲公英) 노트당 노출 중간값",
    "url": "https://www.xiaohongshu.com/user/profile/610f8f8d000000000100a0e7?xsec_token=ABXSHUUDWcbPyL8XIJhsoJbv4bRN9z_G4Swd273ZpBNu4=&xsec_source=pc_user"
   },
   {
    "tier": "미들 이하",
    "name": "모집 중",
    "region": "중화",
    "platform": "",
    "followers": 0,
    "status": "recruit",
    "statusRaw": "",
    "brands": [
     "텐더가든",
     "토코보",
     "스킨스탠다드"
    ],
    "format": "한남·이태원의 트렌디한 K-뷰티 체험 및 필수 구매템 추천 콘텐츠.",
    "cost": 0,
    "est": 0,
    "lo": 0,
    "hi": 0,
    "src": "인플루언서 미정"
   }
  ]
 },
 {
  "name": "해운대",
  "region": "대만",
  "direction": "덥고 습한 대만 날씨에 맞춘 약사 추천 쇼핑 리스트",
  "people": [
   {
    "tier": "대만 미들",
    "name": "shiung_1124",
    "region": "대만",
    "platform": "Instagram",
    "followers": 33000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "유이크"
    ],
    "format": "부산 여행 동선 속 약국 쇼핑 리스트",
    "cost": 2400000,
    "est": 10936,
    "lo": 7288,
    "hi": 26249,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://www.instagram.com/shiung_1124/"
   },
   {
    "tier": "대만 미들",
    "name": "__yyciin",
    "region": "대만",
    "platform": "Instagram",
    "followers": 19000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "스킨스탠다드",
     "유이크"
    ],
    "format": "부산 여행 동선 속 약국 쇼핑 리스트",
    "cost": 2700000,
    "est": 42642,
    "lo": 26644,
    "hi": 87786,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://www.instagram.com/__yyciin/"
   },
   {
    "tier": "대만 미들",
    "name": "yyc__05",
    "region": "대만",
    "platform": "Instagram",
    "followers": 120000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "토코보",
     "리포데이"
    ],
    "format": "부산 여행 동선 속 약국 쇼핑 리스트",
    "cost": 2100000,
    "est": 35534,
    "lo": 17767,
    "hi": 71068,
    "src": "수집 불가 → 팔로워 × 동일 캠페인 평균 비율 추정",
    "url": "https://www.instagram.com/yyc__05/reels/"
   },
   {
    "tier": "대만 미들",
    "name": "ash.sy_",
    "region": "대만",
    "platform": "Instagram",
    "followers": 56000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "리포데이",
     "스킨스탠다드"
    ],
    "format": "부산 여행 동선 속 약국 쇼핑 리스트",
    "cost": 2850000,
    "est": 10124,
    "lo": 7857,
    "hi": 17543,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://www.instagram.com/ash.sy_/"
   },
   {
    "tier": "대만 미들",
    "name": "j_an0808",
    "region": "대만",
    "platform": "Instagram",
    "followers": 44000,
    "status": "nego",
    "statusRaw": "협상중 (날짜&가격)",
    "brands": [
     "텐더가든",
     "리포데이",
     "유이크"
    ],
    "format": "부산 여행 동선 속 약국 쇼핑 리스트",
    "cost": 4800000,
    "est": 63936,
    "lo": 23900,
    "hi": 136340,
    "src": "인스타 최근 릴스 조회수 중간값",
    "url": "https://www.instagram.com/j_an0808"
   }
  ]
 }
]
