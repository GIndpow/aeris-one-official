interface BrandMarkProps {
  className?: string;
  tone?: 'light' | 'dark';
}

/**
 * 原创 AERIS 极简声学几何标识：双同心声波圆弧 + 精密无衬线字标
 */
export function BrandMark({ className = '', tone = 'light' }: BrandMarkProps) {
  const strokeColor = tone === 'light' ? '#F4F2EE' : '#141416';
  const accentColor = tone === 'light' ? '#C8AA82' : '#85653D';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="14" cy="14" r="11.5" stroke={strokeColor} strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="14" cy="14" r="7.5" stroke={accentColor} strokeWidth="1.25" />
        <circle cx="14" cy="14" r="2.2" fill={strokeColor} />
        <line x1="14" y1="2.5" x2="14" y2="5.5" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.7" />
      </svg>
      <span
        className="font-[family-name:var(--font-display)] text-[15px] font-semibold tracking-[0.26em] uppercase leading-none"
        style={{ color: strokeColor }}
      >
        AERIS
      </span>
    </span>
  );
}
