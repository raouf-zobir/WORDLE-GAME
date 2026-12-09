interface RetroEmblemProps {
  size?: 'sm' | 'lg';
}

export function RetroEmblem({ size = 'sm' }: RetroEmblemProps) {
  const dims = size === 'lg' ? 'w-11 h-11' : 'w-7 h-7';
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={dims}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="6"
        className="fill-[#1C1917] dark:fill-[#F2EFE9]"
      />
      <rect x="6" y="6" width="11" height="11" rx="2" fill="#2E7D32" />
      <rect x="19" y="6" width="11" height="11" rx="2" fill="#E5A91A" />
      <rect
        x="6"
        y="19"
        width="11"
        height="11"
        rx="2"
        className="fill-[#78716C] dark:fill-[#57534E]"
      />
      <rect x="19" y="19" width="11" height="11" rx="2" fill="#2E7D32" />
    </svg>
  );
}
