interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]/15 border border-[#3B82F6]/35">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L4.5 5.6V11.8C4.5 16.55 7.7 20.85 12 22C16.3 20.85 19.5 16.55 19.5 11.8V5.6L12 2.5Z"
            stroke="#38BDF8"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 12.2H10.3L11.4 9.5L13.1 14.5L14.2 12.2H15.8"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <span className="block font-display text-base font-semibold tracking-tight text-white whitespace-nowrap">
            SAFEGUARD
          </span>
          <span className="block text-[11px] text-[#8DA4C8] whitespace-nowrap">
            Smart Accident Detection
          </span>
        </div>
      )}
    </div>
  );
}
