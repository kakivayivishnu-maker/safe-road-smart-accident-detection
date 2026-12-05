import { Info } from 'lucide-react';

interface DemoNoticeBannerProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function DemoNoticeBanner({
  title,
  description,
  actionLabel,
  onAction,
}: DemoNoticeBannerProps) {
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl bg-[#0B152C] border border-[#1D3564] px-5 py-4"
    >
      <div className="flex items-start gap-3 min-w-0">
        <Info className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#E6EEF9]">{title}</p>
          <p className="text-xs text-[#94A9CA] mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="self-start sm:self-center shrink-0 whitespace-nowrap rounded-lg border border-[#294680] bg-[#132447] px-3.5 py-2 text-xs font-medium text-[#E6EEF9] hover:border-[#3B82F6] hover:bg-[#19305C] cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </section>
  );
}
