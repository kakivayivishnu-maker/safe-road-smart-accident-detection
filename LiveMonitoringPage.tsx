import {
  Activity,
  Compass,
  Cpu,
  Gauge,
  MapPin,
  Radio,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Smartphone,
  Square,
} from 'lucide-react';
import type {
  LivePhoneSensorsState,
  SensorStreamStatus,
} from '../hooks/usePhoneSensors';
import type { ImpactSensitivity, SafetySettings } from '../types/safeguard';
import { formatTimestamp, getSensitivityThresholdG } from '../utils/safetyLogic';
import { formatSignedAxis, getThresholdGValue } from '../utils/sensorMath';

interface LiveMonitoringPageProps {
  sensors: LivePhoneSensorsState;
  settings: SafetySettings;
  onStartSensors: () => void;
  onStopSensors: () => void;
  onResetPeak: () => void;
  onUpdateSettings: (updates: Partial<SafetySettings>) => void;
  onOpenAlertDrill: () => void;
  onOpenSettings: () => void;
}

function describeStatus(status: SensorStreamStatus): { label: string; colorClass: string } {
  switch (status) {
    case 'active':
      return { label: 'Streaming Live', colorClass: 'text-[#4ADE80]' };
    case 'listening':
    case 'requesting':
      return { label: 'Listening...', colorClass: 'text-[#38BDF8]' };
    case 'no-hardware':
      return { label: 'No IMU Hardware Detected', colorClass: 'text-[#FBBF24]' };
    case 'denied':
      return { label: 'Permission Denied', colorClass: 'text-[#F87171]' };
    case 'unsupported':
      return { label: 'Unsupported Browser', colorClass: 'text-[#F87171]' };
    default:
      return { label: 'Standby', colorClass: 'text-[#94A9CA]' };
  }
}

export function LiveMonitoringPage({
  sensors,
  settings,
  onStartSensors,
  onStopSensors,
  onResetPeak,
  onUpdateSettings,
  onOpenAlertDrill,
  onOpenSettings,
}: LiveMonitoringPageProps) {
  const thresholdG = getThresholdGValue(settings.impactSensitivity);
  const motionMeta = describeStatus(sensors.motionStatus);
  const orientationMeta = describeStatus(sensors.orientationStatus);
  const gpsMeta = describeStatus(sensors.gpsStatus);

  const sensitivities: ImpactSensitivity[] = ['High', 'Balanced', 'Low'];
  const countdownOptions: Array<10 | 15 | 30> = [10, 15, 30];

  // Build real-time SVG polyline strictly from received hardware samples
  const maxChartG = Math.max(thresholdG + 1.2, 5.5, (sensors.peakG ?? 0) + 0.5);
  const chartWidth = 640;
  const chartHeight = 148;
  const thresholdY = chartHeight - (thresholdG / maxChartG) * (chartHeight - 20) - 10;

  const polylinePoints =
    sensors.gHistory.length > 1
      ? sensors.gHistory
          .map((pt, idx) => {
            const x = (idx / (sensors.gHistory.length - 1)) * chartWidth;
            const clamped = Math.min(pt.gForce, maxChartG);
            const y = chartHeight - (clamped / maxChartG) * (chartHeight - 20) - 10;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(' ')
      : '';

  const channels = [
    {
      id: 'phone-accel',
      name: 'Phone 3-Axis Accelerometer',
      protocol: 'Browser DeviceMotion API (m/s² · G-force)',
      status: motionMeta.label,
      statusClass: motionMeta.colorClass,
      reading:
        sensors.totalG !== null
          ? `${sensors.totalG.toFixed(2)} G (${formatSignedAxis(sensors.accelX, 1)}, ${formatSignedAxis(sensors.accelY, 1)}, ${formatSignedAxis(sensors.accelZ, 1)})`
          : '—',
    },
    {
      id: 'phone-gyro',
      name: 'Phone Gyroscope & Tilt',
      protocol: 'Browser DeviceOrientation API (Pitch / Roll / Yaw)',
      status: orientationMeta.label,
      statusClass: orientationMeta.colorClass,
      reading:
        sensors.tiltDeg !== null
          ? `Tilt ${sensors.tiltDeg.toFixed(0)}° · β ${formatSignedAxis(sensors.beta, 0)}° · γ ${formatSignedAxis(sensors.gamma, 0)}°`
          : '—',
    },
    {
      id: 'phone-gps',
      name: 'Phone Live GPS',
      protocol: 'Browser Geolocation Watch API (High Accuracy)',
      status: gpsMeta.label,
      statusClass: gpsMeta.colorClass,
      reading:
        sensors.latitude !== null && sensors.longitude !== null
          ? `${sensors.latitude.toFixed(5)}, ${sensors.longitude.toFixed(5)} (±${sensors.accuracyMeters ?? 0}m)`
          : '—',
    },
    {
      id: 'external-obd',
      name: 'External Vehicle OBD-II / ESP32',
      protocol: 'Hardware Telemetry Bridge (Optional)',
      status: 'Standby · Not connected',
      statusClass: 'text-[#94A9CA]',
      reading: '— (Awaiting external hardware)',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Primary Phone Sensor Control */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#38BDF8]">
            Live Smartphone IMU, Gyroscope &amp; GPS Telemetry
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Live Monitoring
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {sensors.isTracking ? (
            <>
              <button
                type="button"
                onClick={onResetPeak}
                className="inline-flex items-center gap-2 rounded-lg border border-[#294680] bg-[#0B152C] px-3.5 py-2.5 text-sm font-medium text-[#E6EEF9] hover:border-[#3B82F6] hover:bg-[#132447] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                <span>Reset Peak</span>
              </button>
              <button
                type="button"
                onClick={onStopSensors}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D3564] border border-[#3B82F6] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#25427A] cursor-pointer whitespace-nowrap"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>Stop Phone Sensors</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onStartSensors}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Enable Phone Sensors</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAlertDrill}
            className="inline-flex items-center gap-2 rounded-lg border border-[#294680] bg-[#0B152C] px-4 py-2.5 text-sm font-medium text-[#E6EEF9] hover:border-[#3B82F6] hover:bg-[#132447] cursor-pointer whitespace-nowrap"
          >
            <ShieldAlert className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <span>Alert Drill</span>
          </button>
        </div>
      </div>

      {/* Honest Device / Permission Feedback Banner */}
      <section
        aria-label="Phone sensor status notice"
        className="rounded-xl bg-[#0B152C] border border-[#1D3564] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div className="space-y-0.5 text-xs">
          <p className="text-sm font-medium text-white">
            {sensors.motionStatus === 'active'
              ? `Live phone sensors streaming (${sensors.motionSampleCount} accelerometer samples received)`
              : sensors.motionStatus === 'no-hardware'
                ? 'Listening for phone sensors · No IMU accelerometer events detected on this device'
                : sensors.motionStatus === 'denied'
                  ? 'Motion sensor permission denied by browser'
                  : 'Tap Enable Phone Sensors to request real Accelerometer, Gyroscope, and GPS access'}
          </p>
          <p className="text-[#94A9CA] leading-relaxed">
            {sensors.motionError || sensors.gpsError
              ? [sensors.motionError, sensors.gpsError].filter(Boolean).join(' · ')
              : 'Readings are strictly sourced from your device hardware via Web DeviceMotion, DeviceOrientation, and Geolocation APIs over HTTPS. Open this URL on your smartphone for live IMU data.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="self-start sm:self-center shrink-0 whitespace-nowrap rounded-lg border border-[#294680] bg-[#132447] px-3.5 py-2 text-xs font-medium text-[#E6EEF9] hover:border-[#3B82F6] cursor-pointer"
        >
          Firebase Config
        </button>
      </section>

      {/* Live 4-Column Phone Sensor Readout Strip */}
      <section
        aria-label="Live phone sensor metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 rounded-xl border border-[#16294F] bg-[#0B152C] divide-y sm:divide-y-0 sm:divide-x divide-[#16294F]"
      >
        {/* Accelerometer G-Force */}
        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#8DA4C8]">
            <span>Accelerometer G-Force</span>
            <Activity className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p
            data-testid="live-gforce-value"
            className="font-mono text-2xl font-semibold text-white tabular-nums"
          >
            {sensors.totalG !== null ? `${sensors.totalG.toFixed(2)} G` : '—'}
          </p>
          <p className="font-mono text-xs text-[#7D94BA] tabular-nums">
            Peak: {sensors.peakG !== null ? `${sensors.peakG.toFixed(2)} G` : '—'} · Limit{' '}
            {thresholdG.toFixed(1)}G
          </p>
          <p className="font-mono text-[11px] text-[#7088B0] tabular-nums">
            X {formatSignedAxis(sensors.accelX, 1)} · Y {formatSignedAxis(sensors.accelY, 1)} · Z{' '}
            {formatSignedAxis(sensors.accelZ, 1)} m/s²
          </p>
        </div>

        {/* Gyroscope & Tilt */}
        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#8DA4C8]">
            <span>Gyroscope &amp; Tilt</span>
            <Compass className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p
            data-testid="live-tilt-value"
            className={`font-mono text-2xl font-semibold tabular-nums ${
              sensors.rolloverWarning ? 'text-[#F87171]' : 'text-white'
            }`}
          >
            {sensors.tiltDeg !== null ? `${sensors.tiltDeg.toFixed(1)}°` : '—'}
          </p>
          <p className="text-xs text-[#7D94BA]">
            {sensors.tiltDeg === null
              ? 'Awaiting orientation stream'
              : sensors.rolloverWarning
                ? 'High tilt angle (Rollover watch)'
                : 'Vehicle pitch & roll nominal'}
          </p>
          <p className="font-mono text-[11px] text-[#7088B0] tabular-nums">
            α {formatSignedAxis(sensors.alpha, 0)}° · β {formatSignedAxis(sensors.beta, 0)}° · γ{' '}
            {formatSignedAxis(sensors.gamma, 0)}°
          </p>
        </div>

        {/* Phone GPS Speed & Position */}
        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#8DA4C8]">
            <span>Phone GPS Speed</span>
            <MapPin className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p
            data-testid="live-gps-speed"
            className="font-mono text-2xl font-semibold text-white tabular-nums"
          >
            {sensors.speedKmh !== null ? `${sensors.speedKmh} km/h` : '—'}
          </p>
          <p className="font-mono text-xs text-[#7D94BA] tabular-nums truncate">
            {sensors.latitude !== null && sensors.longitude !== null
              ? `${sensors.latitude.toFixed(5)}, ${sensors.longitude.toFixed(5)}`
              : 'Coordinates not locked'}
          </p>
          <p className="font-mono text-[11px] text-[#7088B0] tabular-nums">
            Accuracy:{' '}
            {sensors.accuracyMeters !== null ? `±${sensors.accuracyMeters}m` : 'N/A'}
          </p>
        </div>

        {/* Stream Diagnostics */}
        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#8DA4C8]">
            <span>Phone Sensor Stream</span>
            <Radio className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p className={`font-display text-xl font-semibold ${motionMeta.colorClass}`}>
            {motionMeta.label}
          </p>
          <p className="font-mono text-xs text-[#7D94BA] tabular-nums">
            Samples: {sensors.motionSampleCount} IMU · {sensors.orientationSampleCount} Gyro
          </p>
          <p className="font-mono text-[11px] text-[#7088B0] tabular-nums">
            {sensors.lastMotionAt ? formatTimestamp(sensors.lastMotionAt) : 'No samples yet'}
          </p>
        </div>
      </section>

      {/* Live Accelerometer G-Force Waveform + Threshold Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section className="lg:col-span-3 rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Real-Time Accelerometer G-Force Trace
              </h3>
              <p className="text-xs text-[#8DA4C8] mt-0.5">
                Plots live phone DeviceMotion samples against your {thresholdG.toFixed(1)}G impact
                trigger line
              </p>
            </div>
            <span className="font-mono text-xs text-[#38BDF8] tabular-nums">
              {sensors.gHistory.length} live points
            </span>
          </div>

          <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-4">
            {sensors.gHistory.length > 1 ? (
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-36 overflow-visible"
                role="img"
                aria-label="Live phone accelerometer G-force waveform"
              >
                {/* Threshold dashed line */}
                <line
                  x1="0"
                  y1={thresholdY}
                  x2={chartWidth}
                  y2={thresholdY}
                  stroke="#F59E0B"
                  strokeDasharray="5 5"
                  strokeWidth="1.25"
                />
                <text
                  x={chartWidth - 4}
                  y={Math.max(12, thresholdY - 5)}
                  textAnchor="end"
                  fill="#FBBF24"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  Trigger {thresholdG.toFixed(1)}G
                </text>

                {/* 1G baseline */}
                <line
                  x1="0"
                  y1={chartHeight - (1 / maxChartG) * (chartHeight - 20) - 10}
                  x2={chartWidth}
                  y2={chartHeight - (1 / maxChartG) * (chartHeight - 20) - 10}
                  stroke="#1D3564"
                  strokeWidth="1"
                />

                {/* Live samples polyline */}
                <polyline
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.25"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={polylinePoints}
                />
              </svg>
            ) : (
              <div className="h-36 flex flex-col items-center justify-center text-center px-4 space-y-1.5">
                <p className="text-sm font-medium text-[#C5D5EE]">
                  {sensors.motionStatus === 'denied'
                    ? 'Motion sensor permission was denied'
                    : sensors.isTracking
                      ? 'Waiting for live DeviceMotion accelerometer samples'
                      : 'Phone sensor stream is on standby'}
                </p>
                <p className="text-xs text-[#7D94BA] max-w-md">
                  {sensors.motionStatus === 'denied'
                    ? 'Allow Motion & Orientation access in your smartphone browser settings and ensure SAFEGUARD is opened over HTTPS.'
                    : sensors.motionStatus === 'no-hardware'
                      ? 'Desktop browsers do not have an onboard accelerometer. Open SAFEGUARD on your smartphone and tap Enable Phone Sensors.'
                      : 'Enable Phone Sensors above to begin streaming live accelerometer readings from your phone.'}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Impact Threshold Configuration */}
        <section className="lg:col-span-2 rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-white">
                Impact Trigger Rules
              </h3>
            </div>
            <p className="text-xs text-[#8DA4C8]">
              Automatically opens the check-in countdown if live phone G-force exceeds the limit.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#C5D5EE]">Impact Sensitivity Preset</p>
              <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-[#060D1F] border border-[#16294F]">
                {sensitivities.map((level) => {
                  const active = settings.impactSensitivity === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onUpdateSettings({ impactSensitivity: level })}
                      className={`rounded-md px-3 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#94A9CA] hover:text-white hover:bg-[#112142]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#8DA4C8] flex items-center gap-2">
                <Gauge className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                <span>{getSensitivityThresholdG(settings.impactSensitivity)}</span>
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#132447]">
              <p className="text-xs font-medium text-[#C5D5EE]">Driver Cancel Countdown</p>
              <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-[#060D1F] border border-[#16294F]">
                {countdownOptions.map((sec) => {
                  const active = settings.alertCountdownSeconds === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateSettings({ alertCountdownSeconds: sec })}
                      className={`rounded-md px-3 py-2 text-xs font-mono font-medium tabular-nums cursor-pointer ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#94A9CA] hover:text-white hover:bg-[#112142]'
                      }`}
                    >
                      {sec}s
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#132447] text-xs">
              <span className="text-[#94A9CA]">Auto-notify contacts on expiry</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoNotifyContacts}
                aria-label="Toggle auto-notify emergency contacts"
                onClick={() =>
                  onUpdateSettings({ autoNotifyContacts: !settings.autoNotifyContacts })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors cursor-pointer ${
                  settings.autoNotifyContacts
                    ? 'bg-[#2563EB] border-[#3B82F6]'
                    : 'bg-[#132447] border-[#294680]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transform transition-transform mt-0.5 ${
                    settings.autoNotifyContacts ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Sensor Channel Status Table */}
      <section className="rounded-xl border border-[#16294F] bg-[#0B152C]">
        <div className="flex items-center justify-between gap-4 border-b border-[#16294F] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              Phone &amp; External Sensor Channels
            </h3>
          </div>
          <span className="text-xs text-[#8DA4C8] tabular-nums">
            {[sensors.motionStatus, sensors.orientationStatus, sensors.gpsStatus].filter(
              (s) => s === 'active',
            ).length}{' '}
            of 3 phone feeds active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#16294F] text-xs text-[#7D94BA]">
                <th className="px-6 py-3 font-medium">Sensor Channel</th>
                <th className="px-4 py-3 font-medium">API / Source</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium text-right">Live Reading</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#132447] text-sm">
              {channels.map((ch) => (
                <tr key={ch.id} className="hover:bg-[#0F1D3A]/60">
                  <td className="px-6 py-4 font-medium text-white">{ch.name}</td>
                  <td className="px-4 py-4 text-xs text-[#94A9CA]">{ch.protocol}</td>
                  <td className={`px-4 py-4 text-xs font-medium ${ch.statusClass}`}>
                    {ch.status}
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-xs text-[#C5D5EE] tabular-nums">
                    {ch.reading}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
