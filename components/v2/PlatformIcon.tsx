/** 댓글 옆 플랫폼 앱 아이콘 — 샤오홍슈: 빨간 둥근 사각형 + 小红书, 인스타: 그라데이션 + 카메라 */
export default function PlatformIcon({ platform, size = 28 }: { platform: string; size?: number }) {
  const xhs = /샤오홍슈|xhs|小红书|xiaohongshu/i.test(platform)
  const r = Math.round(size * 0.26)
  if (xhs)
    return (
      <span
        aria-label="샤오홍슈"
        className="mt-0.5 flex shrink-0 items-center justify-center font-black tracking-[-0.06em] text-white"
        style={{ width: size, height: size, borderRadius: r, background: '#ff2442', fontSize: Math.round(size * 0.29), lineHeight: 1 }}
      >
        小红书
      </span>
    )
  return (
    <span
      aria-label="인스타그램"
      className="mt-0.5 flex shrink-0 items-center justify-center"
      style={{ width: size, height: size, borderRadius: r, background: 'radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285aeb 90%)' }}
    >
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.3" cy="6.7" r="1.1" fill="#fff" stroke="none" />
      </svg>
    </span>
  )
}
