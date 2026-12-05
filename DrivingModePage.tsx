import { useEffect, useState } from 'react';
import {
  Activity,
  Clock,
  Compass,
  Navigation,
  PhoneCall,
  Play,
  ShieldAlert,
  Smartphone,
  Square,
  Volume2,
} from 'lucide-react';
import type { LivePhoneSensorsState } from '../hooks/usePhoneSensors';
import type {
  EmergencyContact,
  SafetySettings,
  UserProfile,
} from '../types/safeguard';
import { formatElapsedDuration } from '../utils/safetyLogic';
import { getThresholdGValue } from '../utils/sensorMath';

interface DrivingModePageProps {
  user: UserProfile;
  contacts: EmergencyContact[];
  settings: SafetySettings;
  sensors: LivePhoneSensorsState;
  onStartSensors: () => void;
  onStopSensors: () => void;
  onUpdateSettings: (updates: Partial<SafetySettings>) => void;
  onOpenAlertDrill: () => void;
}

export function DrivingModePage({
  user,
  contacts,
  settings,
  sensors,
  onStartSensors,
  onStopSensors,
  onUpdateSettings,
  onOpenAlertDrill,
}: DrivingModePageProps) {
  const [sessionActive, setSessionActive] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!sessionActive) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sessionActive]);

  const handleToggleSession = () => {
    if (sessionActive) {
      setSessionActive(false);
    } else {
      setElapsedSeconds(0);
      setSessionActive(true);
      if (!sensors.isTracking) {
        onStartSensors();
      }
    }
  };

  const thresholdG = getThresholdGValue(settings.impactSensitivity);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#38BDF8]">
            High-Contrast In-Vehicle Cockpit · {user.vehiclePlate}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Driving Mode
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={sensors.isTracking ? onStopSensors : onStartSensors}
            className="inline-flex items-center gap-2 rounded-lg border border-[#294680] bg-[#0B152C] px-4 py-2.5 text-sm font-medium text-[#E6EEF9] hover:border-[#3B82F6] hover:bg-[#132447] cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <span>{sensors.isTracking ? 'Stop Phone Sensors' : 'Enable Phone Sensors'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSession}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white cursor-pointer whitespace-nowrap ${
              sessionActive
                ? 'bg-[#1D3564] border border-[#3B82F6] hover:bg-[#25427A]'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
            }`}
          >
            {sessionActive ? (
              <>
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>End Driving Session</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Start Driving Session</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Primary Cockpit Display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Session Timer, Live GPS Speed, Live G-Force & Tilt */}
        <section className="lg:col-span-2 rounded-xl border border-[#1D3564] bg-[#0B152C] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#8DA4C8]">
                <Clock className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                <span>Trip Session Timer</span>
              </div>
              <p
                data-testid="driving-elapsed-timer"
                className="font-mono text-3xl sm:text-4xl font-semibold text-white tabular-nums tracking-tight"
              >
                {formatElapsedDuration(elapsedSeconds)}
              </p>
              <p className="text-xs text-[#7088B0]">
                {sessionActive ? 'Session active' : 'Ready to begin session'}
              </p>
            </div>

            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#8DA4C8]">
                <Navigation className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                <span>Live Phone GPS Speed</span>
              </div>
              <p className="font-mono text-3xl sm:text-4xl font-semibold text-white tabular-nums tracking-tight">
                {sensors.speedKmh !== null ? `${sensors.speedKmh} km/h` : 'N/A'}
              </p>
              <p className="text-xs text-[#7088B0]">
                {sensors.gpsStatus === 'active'
                  ? sensors.speedKmh !== null
                    ? `Live GPS (±${sensors.accuracyMeters ?? 0}m)`
                    : 'GPS locked · Move outdoors for speed'
                  : 'Enable Phone Sensors for live GPS speed'}
              </p>
            </div>

            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#8DA4C8]">
                <Activity className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                <span>Live Phone G-Force</span>
              </div>
              <p className="font-mono text-3xl font-semibold text-white tabular-nums tracking-tight">
                {sensors.totalG !== null ? `${sensors.totalG.toFixed(2)} G` : '—'}
              </p>
              <p className="font-mono text-xs text-[#7088B0] tabular-nums">
                Peak {sensors.peakG !== null ? `${sensors.peakG.toFixed(2)} G` : '—'} · Alert at{' '}
                {thresholdG.toFixed(1)}G
              </p>
            </div>

            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#8DA4C8]">
                <Compass className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                <span>Phone Orientation Tilt</span>
              </div>
              <p
                className={`font-mono text-3xl font-semibold tabular-nums tracking-tight ${
                  sensors.rolloverWarning ? 'text-[#F87171]' : 'text-white'
                }`}
              >
                {sensors.tiltDeg !== null ? `${sensors.tiltDeg.toFixed(0)}°` : '—'}
              </p>
              <p className="text-xs text-[#7088B0]">
                {sensors.orientationStatus === 'active'
                  ? sensors.rolloverWarning
                    ? 'Steep tilt detected'
                    : 'Orientation stable'
                  : sensors.orientationStatus === 'no-hardware'
                    ? 'No phone gyroscope on this device'
                    : 'Awaiting phone orientation'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[#16294F] text-xs">
            <p className="text-[#94A9CA]">
              {sensors.latitude !== null && sensors.longitude !== null ? (
                <>
                  Live GPS:{' '}
                  <span className="font-mono text-white tabular-nums">
                    {sensors.latitude.toFixed(5)}, {sensors.longitude.toFixed(5)}
                  </span>
                </>
              ) : sensors.gpsError || sensors.motionError ? (
                <span className="text-[#FCA5A5]">
                  {sensors.gpsError || sensors.motionError}
                </span>
              ) : (
                'Starting a driving session automatically requests your phone Accelerometer, Gyroscope, and GPS.'
              )}
            </p>
            <span className="font-mono text-[#38BDF8] whitespace-nowrap tabular-nums">
              {sensors.motionSampleCount > 0
                ? `${sensors.motionSampleCount} live IMU samples`
                : 'IMU standby'}
            </span>
          </div>
        </section>

        {/* Prominent Emergency SOS Action */}
        <section className="rounded-xl border border-[#294680] bg-[#0B152C] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#FCA5A5]">Manual Emergency Workflow</p>
            <h3 className="font-display text-xl font-semibold text-white">Emergency SOS</h3>
            <p className="text-xs text-[#94A9CA] leading-relaxed">
              Starts the {settings.alertCountdownSeconds}-second SAFEGUARD countdown drill and
              previews dispatch to your primary emergency contacts.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAlertDrill}
            className="w-full rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-5 py-6 flex flex-col items-center justify-center gap-2 text-white cursor-pointer"
          >
            <ShieldAlert className="h-8 w-8" aria-hidden="true" />
            <span className="font-display text-lg font-semibold">Trigger SOS Drill</span>
            <span className="text-xs text-red-100">Simulated alert workflow</span>
          </button>

          <p className="text-[11px] text-[#7D94BA]">
            In a real emergency, always dial local emergency services (112 / 911).
          </p>
        </section>
      </div>

      {/* Bottom Row: Cockpit Safety Preferences & Quick Emergency Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              Cockpit Safety Preferences
            </h3>
          </div>

          <div className="divide-y divide-[#132447] text-sm">
            <div className="py-3.5 first:pt-0 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-[#E6EEF9]">Voice &amp; Audio Alert Cues</p>
                <p className="text-xs text-[#8DA4C8]">Announce countdown prompts while driving</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.drivingAudioCues}
                aria-label="Toggle voice and audio alert cues"
                onClick={() => onUpdateSettings({ drivingAudioCues: !settings.drivingAudioCues })}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors cursor-pointer ${
                  settings.drivingAudioCues
                    ? 'bg-[#2563EB] border-[#3B82F6]'
                    : 'bg-[#132447] border-[#294680]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transform transition-transform mt-0.5 ${
                    settings.drivingAudioCues ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="py-3.5 last:pb-0 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-[#E6EEF9]">Auto-Reply While Driving</p>
                <p className="text-xs text-[#8DA4C8]">
                  Mark status as driving for incoming calls (requires mobile companion)
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoReplyWhileDriving}
                aria-label="Toggle auto-reply while driving"
                onClick={() =>
                  onUpdateSettings({ autoReplyWhileDriving: !settings.autoReplyWhileDriving })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors cursor-pointer ${
                  settings.autoReplyWhileDriving
                    ? 'bg-[#2563EB] border-[#3B82F6]'
                    : 'bg-[#132447] border-[#294680]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transform transition-transform mt-0.5 ${
                    settings.autoReplyWhileDriving ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              Priority Contacts on Standby
            </h3>
          </div>

          {contacts.length > 0 ? (
            <ul className="divide-y divide-[#132447]">
              {contacts.slice(0, 3).map((contact) => (
                <li
                  key={contact.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {contact.name}
                      {contact.isPrimary && (
                        <span className="text-xs font-normal text-[#38BDF8] ml-2">· Primary</span>
                      )}
                    </p>
                    <p className="text-xs text-[#8DA4C8] truncate">{contact.relationship}</p>
                  </div>
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="rounded-lg border border-[#294680] bg-[#132447] px-3 py-1.5 font-mono text-xs text-[#E6EEF9] hover:border-[#3B82F6] whitespace-nowrap tabular-nums"
                  >
                    {contact.phone}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#8DA4C8]">No emergency contacts configured yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
