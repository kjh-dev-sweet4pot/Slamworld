/** 성장 리포트 페이지 전용 배경 — 사이트 공통 베이지 대신 밝은 블루그레이 */
export default function GrowthCasesLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[linear-gradient(180deg,#eef2f9_0%,#f7f9fc_40%,#ffffff_100%)]">{children}</div>
}
