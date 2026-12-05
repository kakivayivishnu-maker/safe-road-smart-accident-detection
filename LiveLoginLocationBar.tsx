import { MapPin, RefreshCw } from 'lucide-react';
import type { LoginLocationState } from '../hooks/useLoginLocation';
import type { LoginLocationRecord } from '../types/safeguard';
import { formatCoordinates } from '../utils/locationFormat';
import { formatTimestamp } from '../utils/safetyLogic';

interface LiveLoginLocationBarProps {
  locationState: LoginLocationState;
  savedRecord?: LoginLocationRecord | null;
  onRefresh: () => void;
  variant?: 'compact' | 'panel';
}

export function LiveLoginLocationBar({
  locationState,
  savedRecord = null,
  onRefresh,
  variant = 'compact',
}: LiveLoginLocationBarProps) {
  const activeRecord = locationState.record ?? savedRecord;
  const isDetecting = locationState.status === 'detecting';

  const headingLabel =
    variant === 'compact' ? 'Live Login Location' : 'Last Verified Login Location';

  return (
    <section
      aria-label={headingLabel}
      data-testid="live-login-location"
      className={`rounded-xl border border-[#192E59] bg-[#0A142B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
        variant === 'panel' ? 'px-5 py-4' : 'px-4 py-3.5'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <MapPin
          className={`h-4 w-4 shrink-0 mt-0.5 ${
            activeRecord ? 'text-[#38BDF8]' : 'text-[#7088B0]'
          }`}
          aria-hidden="true"
        />
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="font-medium text-[#8DA4C8]">{headingLabel}</span>
            {activeRecord && (
              <>
                <span className="text-[#3E5887]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-[#7D94BA] tabular-nums">
                  {formatTimestamp(activeRecord.capturedAt)}
                </span>
              </>
            )}
          </div>

          {activeRecord ? (
            <>
              <p className="text-sm font-medium text-white truncate">
                {activeRecord.placeName ?? 'Live GPS Coordinates Captured'}
              </p>
              <p className="font-mono text-xs text-[#94A9CA] tabular-nums">
                {formatCoordinates(activeRecord.latitude, activeRecord.longitude)}
                {activeRecord.accuracyMeters !== null && ` · ±${activeRecord.accuracyMeters}m`}
              </p>
            </>
          ) : (
            <p className="text-xs text-[#94A9CA] leading-relaxed">
              {isDetecting
                ? 'Detecting live location from browser...'
                : locationState.errorMessage ??
                  'Tap Detect Location to capture your real login place.'}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isDetecting}
        className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-lg border border-[#243E73] bg-[#102042] px-3 py-1.5 text-xs font-medium text-[#E6EEF9] hover:border-[#3B82F6] hover:bg-[#172C59] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
      >
        <RefreshCw
          className={`h-3.5 w-3.5 text-[#38BDF8] ${isDetecting ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        <span>{activeRecord ? 'Refresh' : isDetecting ? 'Detecting' : 'Detect Location'}</span>
      </button>
    </section>
  );
}
