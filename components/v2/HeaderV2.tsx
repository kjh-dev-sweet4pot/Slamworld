'use client'

import ChangelogBadge from './ChangelogModal'

interface HeaderV2Props {
  collectedLabel?: string
  partnerBrand?: string | null
  locationCount?: number
  onPrintPdf?: () => void
  onDownloadExcel?: () => void
  onLogout?: () => void
}

export default function HeaderV2({
  collectedLabel = '08.31 수집 기준 · 자동 수집 · 다음 09.30',
  partnerBrand,
  locationCount,
  onPrintPdf,
  onDownloadExcel,
  onLogout,
}: HeaderV2Props) {
  return (
    <header className="sticky top-0 z-50 flex items-center gap-2 sm:gap-4 px-3 sm:px-10 py-3.5 bg-white border-b border-[#f0e6d2]">
      <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3.5">
        <div className="flex items-center gap-2 sm:gap-3.5">
          <span className="text-[15px] leading-tight [word-break:keep-all] sm:text-[19px] font-extrabold text-[#1a1d2e]">
            {partnerBrand ? `${partnerBrand} 인플루언서 리포트` : 'SLAM 인플루언서 리포트'}
          </span>
          <ChangelogBadge className="hidden sm:inline-block text-[11px] font-bold text-[#3557d6] bg-[#eef2ff] px-2 py-1 rounded-full" />
        </div>
        <div className="text-[11px] sm:text-[12px] text-[#6b6558]">
          {collectedLabel}
        </div>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3.5">
        <a
          href="/owm-campaign"
          className="inline-flex items-center text-[12px] font-bold text-[#3557d6] bg-[#eef2ff] hover:bg-[#e0e7ff] rounded-full px-2.5 sm:px-3 py-[6px] no-underline transition-colors whitespace-nowrap"
        >
          <span className="sm:hidden">12월 캠페인 →</span><span className="hidden sm:inline">12월 지점별 캠페인 →</span>
        </a>
        {onPrintPdf && (
          <button
            type="button"
            onClick={onPrintPdf}
            className="hidden sm:inline-block whitespace-nowrap text-[12px] sm:text-[13px] font-bold text-[#1a1d2e] bg-white hover:bg-[#faf7f0] border border-[#e3d9c4] rounded-[6px] px-2.5 sm:px-3.5 py-2 sm:py-[9px] transition-colors"
          >
            PDF 저장
          </button>
        )}
        {onDownloadExcel && (
          <button
            type="button"
            onClick={onDownloadExcel}
            className="hidden sm:inline-block whitespace-nowrap text-[12px] sm:text-[13px] font-bold text-white bg-[#1f7a4d] hover:bg-[#19663f] rounded-[6px] px-2.5 sm:px-3.5 py-2 sm:py-2.5 transition-colors"
          >
            엑셀 저장
          </button>
        )}
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="whitespace-nowrap text-[12px] sm:text-[13px] font-medium text-[#6b6558] hover:text-[#1a1d2e] bg-transparent px-1 py-[9px] transition-colors"
          >
            로그아웃
          </button>
        )}
      </div>
    </header>
  )
}
