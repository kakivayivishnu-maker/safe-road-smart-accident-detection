import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { EmergencyContact } from '../types/safeguard';

export type AlertTriggerContext =
  | { kind: 'drill' }
  | { kind: 'live-impact'; peakG: number; locationLabel: string };

interface AlertDrillModalProps {
  open: boolean;
  countdownSeconds: number;
  contacts: EmergencyContact[];
  triggerContext: AlertTriggerContext;
  onClose: () => void;
  onCompleteDrill: (outcome: 'dispatched' | 'cancelled') => void;
}

export function AlertDrillModal({
  open,
  countdownSeconds,
  contacts,
  triggerContext,
  onClose,
  onCompleteDrill,
}: AlertDrillModalProps) {
  const [remaining, setRemaining] = useState(countdownSeconds);
  const [completed, setCompleted] = useState<'dispatched' | 'cancelled' | null>(null);

  const isLiveImpact = triggerContext.kind === 'live-impact';

  useEffect(() => {
    if (!open) return;
    setRemaining(countdownSeconds);
    setCompleted(null);
  }, [open, countdownSeconds, triggerContext]);

  useEffect(() => {
    if (!open || completed !== null) return;
    if (remaining <= 0) {
      setCompleted('dispatched');
      onCompleteDrill('dispatched');
      return;
    }

    const timer = window.setTimeout(() => {
      setRemaining((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [open, remaining, completed, onCompleteDrill]);

  if (!open) return null;

  const handleCancelDrill = () => {
    setCompleted('cancelled');
    onCompleteDrill('cancelled');
  };

  const handleConfirmNow = () => {
    setCompleted('dispatched');
    onCompleteDrill('dispatched');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="alert-drill-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/80 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#0B152C] border border-[#294680] p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className={`text-xs font-medium ${isLiveImpact ? 'text-[#F87171]' : 'text-[#38BDF8]'}`}>
              {isLiveImpact
                ? `Live Phone Accelerometer Trigger · ${triggerContext.peakG.toFixed(2)}G Measured`
                : 'Simulated Workflow Test · No Real Emergency Dispatched'}
            </p>
            <h2
              id="alert-drill-title"
              className="font-display text-xl font-semibold text-white"
            >
              {completed === 'dispatched'
                ? isLiveImpact
                  ? 'Sensor Impact Logged'
                  : 'Simulated Dispatch Logged'
                : completed === 'cancelled'
                  ? 'Alert Cancelled by Driver'
                  : isLiveImpact
                    ? 'Impact Threshold Exceeded'
                    : 'Emergency Alert Countdown Drill'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alert drill dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8DA4C8] hover:bg-[#132447] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {completed === null ? (
          <>
            <div className="flex items-center justify-between rounded-lg bg-[#060D1F] border border-[#1D3564] px-5 py-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-white">Driver Check-In Window</p>
                  <p className="text-xs text-[#8DA4C8]">
                    {isLiveImpact
                      ? 'Confirm you are safe to cancel, or log this phone sensor alert immediately.'
                      : 'Cancel if you are safe, or confirm to log a simulated dispatch.'}
                  </p>
                </div>
              </div>
              <span className="font-mono text-3xl font-semibold text-[#38BDF8] tabular-nums">
                {String(remaining).padStart(2, '0')}s
              </span>
            </div>

            {isLiveImpact && (
              <p className="text-xs text-[#94A9CA]">
                Location context: <span className="text-[#E6EEF9]">{triggerContext.locationLabel}</span>
              </p>
            )}

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#94A9CA]">
                Configured Recipients ({contacts.length})
              </p>
              {contacts.length > 0 ? (
                <ul className="divide-y divide-[#16294F] rounded-lg border border-[#16294F] bg-[#081226]">
                  {contacts.slice(0, 3).map((contact) => (
                    <li
                      key={contact.id}
                      className="flex items-center justify-between px-4 py-2.5 text-xs"
                    >
                      <span className="font-medium text-[#E6EEF9]">{contact.name}</span>
                      <span className="text-[#8DA4C8] font-mono tabular-nums">{contact.phone}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#8DA4C8]">
                  No emergency contacts added yet. Add contacts in Emergency Contacts.
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancelDrill}
                className="rounded-lg border border-[#294680] bg-[#132447] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#19305C] cursor-pointer whitespace-nowrap"
              >
                Cancel Alert (I Am Safe)
              </button>
              <button
                type="button"
                onClick={handleConfirmNow}
                className="rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#B91C1C] cursor-pointer whitespace-nowrap"
              >
                {isLiveImpact ? 'Log Sensor Alert Now' : 'Log Simulated Dispatch Now'}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg bg-[#060D1F] border border-[#1D3564] p-4">
              <CheckCircle2
                className="h-5 w-5 text-[#22C55E] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm text-[#C5D5EE] space-y-1">
                <p className="font-medium text-white">
                  {completed === 'dispatched'
                    ? isLiveImpact
                      ? 'Live phone sensor impact has been saved to Accident History.'
                      : 'A Simulated Drill entry has been saved to Accident History.'
                    : 'Alert cancellation recorded in Accident History as False Alarm.'}
                </p>
                <p className="text-xs text-[#8DA4C8]">
                  External SMS/call dispatch requires connecting Firebase Cloud Functions or a
                  telephony gateway. In a real emergency, dial 112 / 911 directly.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
