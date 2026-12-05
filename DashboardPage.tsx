import {
  Activity,
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  CircleDashed,
  Siren,
  Users,
} from 'lucide-react';
import { LiveLoginLocationBar } from '../components/LiveLoginLocationBar';
import { DEMO_HOSPITALS, DEMO_POLICE_STATIONS } from '../data/demoData';
import type { LoginLocationState } from '../hooks/useLoginLocation';
import type { LivePhoneSensorsState } from '../hooks/usePhoneSensors';
import type {
  AccidentRecord,
  AuthenticatedPage,
  EmergencyContact,
  FirebaseIntegrationStatus,
  LoginLocationRecord,
  SafetySettings,
  UserProfile,
} from '../types/safeguard';
import { computeReadinessChecklist, formatTimestamp } from '../utils/safetyLogic';

interface DashboardPageProps {
  user: UserProfile;
  contacts: EmergencyContact[];
  accidents: AccidentRecord[];
  settings: SafetySettings;
  sensors: LivePhoneSensorsState;
  loginLocation: LoginLocationRecord | null;
  loginLocationState: LoginLocationState;
  onRefreshLoginLocation: () => void;
  firebaseStatus: FirebaseIntegrationStatus;
  onNavigate: (page: AuthenticatedPage) => void;
  onOpenAlertDrill: () => void;
}

export function DashboardPage({
  user,
  contacts,
  accidents,
  settings,
  sensors,
  loginLocation,
  loginLocationState,
  onRefreshLoginLocation,
  firebaseStatus,
  onNavigate,
  onOpenAlertDrill,
}: DashboardPageProps) {
  const readiness = computeReadinessChecklist(
    user,
    contacts,
    settings,
    firebaseStatus.isConfigured,
  );
  const completedCount = readiness.filter((item) => item.complete).length;
  const preferredHospital = DEMO_HOSPITALS.find((h) => h.id === settings.preferredHospitalId);
  const preferredPolice = DEMO_POLICE_STATIONS.find(
    (p) => p.id === settings.preferredPoliceStationId,
  );

  return (
    <div className="space-y-7">
      {/* Page Intro */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#38BDF8]">
            {user.fullName} · {user.vehicleModel}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Safety Operations Overview
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('driving-mode')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
          >
            <Car className="h-4 w-4" aria-hidden="true" />
            <span>Open Driving Mode</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('live-monitoring')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#243E73] bg-[#0A142B] px-4 py-2.5 text-sm font-medium text-[#E6EEF9] hover:border-[#3B82F6] hover:bg-[#122244] cursor-pointer whitespace-nowrap"
          >
            <Activity className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
            <span>Live Phone Sensors</span>
          </button>
        </div>
      </div>

      {/* Live Login Location Panel */}
      <LiveLoginLocationBar
        locationState={loginLocationState}
        savedRecord={loginLocation}
        onRefresh={onRefreshLoginLocation}
        variant="panel"
      />

      {/* 4-Column Flat KPI Strip */}
      <section
        aria-label="System summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 rounded-xl border border-[#16294F] bg-[#0B152C] divide-y sm:divide-y-0 sm:divide-x divide-[#16294F]"
      >
        <div className="p-5 space-y-1.5">
          <p className="text-xs text-[#8DA4C8]">Backend Mode</p>
          <p className="font-display text-xl font-semibold text-white">
            {firebaseStatus.isConfigured ? 'Firebase Ready' : 'Local Demo'}
          </p>
          <p className="text-xs text-[#7088B0] font-mono tabular-nums">
            {firebaseStatus.configuredCount}/{firebaseStatus.totalRequired} Firebase keys set
          </p>
        </div>

        <div className="p-5 space-y-1.5">
          <p className="text-xs text-[#8DA4C8]">Emergency Contacts</p>
          <p className="font-display text-xl font-semibold text-white tabular-nums">
            {contacts.length} Configured
          </p>
          <p className="text-xs text-[#7088B0]">
            {contacts.find((c) => c.isPrimary)?.name ?? 'No primary contact'}
          </p>
        </div>

        <div className="p-5 space-y-1.5">
          <p className="text-xs text-[#8DA4C8]">Logged Incident Records</p>
          <p className="font-display text-xl font-semibold text-white tabular-nums">
            {accidents.length} Total
          </p>
          <p className="text-xs text-[#7088B0]">
            Demo, drill &amp; live sensor logs
          </p>
        </div>

        <div className="p-5 space-y-1.5">
          <p className="text-xs text-[#8DA4C8]">Phone Sensor Stream</p>
          <p
            className={`font-display text-xl font-semibold ${
              sensors.motionStatus === 'active'
                ? 'text-[#4ADE80]'
                : sensors.isTracking
                  ? 'text-[#38BDF8]'
                  : 'text-[#F59E0B]'
            }`}
          >
            {sensors.motionStatus === 'active'
              ? `${(sensors.totalG ?? 0).toFixed(2)} G Live`
              : sensors.motionStatus === 'no-hardware'
                ? 'No IMU'
                : sensors.isTracking
                  ? 'Listening'
                  : 'Standby'}
          </p>
          <p className="text-xs text-[#7088B0] font-mono tabular-nums">
            {sensors.motionStatus === 'active'
              ? `${sensors.motionSampleCount} real IMU samples`
              : 'Enable in Live Monitoring'}
          </p>
        </div>
      </section>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Columns: Recent Incident & Drill Ledger */}
        <section className="xl:col-span-2 rounded-xl border border-[#16294F] bg-[#0B152C] flex flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-[#16294F] px-6 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Recent Incident &amp; Drill Ledger
              </h3>
              <p className="text-xs text-[#8DA4C8] mt-0.5">
                Clearly labelled demo records and user-triggered alert drills
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('accident-history')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:text-[#60A5FA] whitespace-nowrap cursor-pointer"
            >
              <span>View All History</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#16294F] text-xs text-[#7D94BA]">
                  <th className="px-6 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Origin</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#132447] text-sm">
                {accidents.slice(0, 4).map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-[#0F1D3A]/80"
                  >
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-white">{record.title}</p>
                      <p className="text-xs text-[#8DA4C8] mt-0.5">{record.locationLabel}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#94A9CA] whitespace-nowrap">
                      {record.source}
                    </td>
                    <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                      <span
                        className={
                          record.status === 'Resolved'
                            ? 'text-[#4ADE80] font-medium'
                            : record.status === 'Simulated'
                              ? 'text-[#38BDF8] font-medium'
                              : record.status === 'False Alarm'
                                ? 'text-[#FBBF24] font-medium'
                                : 'text-[#F87171] font-medium'
                        }
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-xs text-[#8DA4C8] whitespace-nowrap tabular-nums">
                      {formatTimestamp(record.occurredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Column: Safety Readiness Checklist */}
        <section className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-base font-semibold text-white">
              Readiness Checklist
            </h3>
            <span className="font-mono text-xs text-[#38BDF8] tabular-nums">
              {completedCount}/{readiness.length} Ready
            </span>
          </div>

          <ul className="divide-y divide-[#132447]">
            {readiness.map((item) => (
              <li key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                {item.complete ? (
                  <CheckCircle2
                    className="h-4 w-4 text-[#22C55E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <CircleDashed
                    className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#E6EEF9]">{item.label}</p>
                  <p className="text-xs text-[#8DA4C8] mt-0.5">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#16294F] space-y-3 text-xs">
            <div className="space-y-0.5">
              <p className="text-[#7D94BA]">Preferred Hospital (Demo)</p>
              <p className="text-[#E6EEF9] font-medium truncate">
                {preferredHospital?.name ?? 'Not selected'}
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[#7D94BA]">Primary Patrol Sector (Demo)</p>
              <p className="text-[#E6EEF9] font-medium truncate">
                {preferredPolice?.name ?? 'Not selected'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Quick Module Launchpad */}
      <section aria-label="Quick module shortcuts" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('emergency-contacts')}
          className="text-left rounded-xl border border-[#16294F] bg-[#0B152C] p-5 hover:border-[#3B82F6] hover:bg-[#0F1D3A] cursor-pointer space-y-2"
        >
          <Users className="h-5 w-5 text-[#38BDF8]" aria-hidden="true" />
          <p className="font-display text-sm font-semibold text-white">Emergency Contacts</p>
          <p className="text-xs text-[#8DA4C8]">
            Manage priority family and medical alert recipients
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('nearby-hospitals')}
          className="text-left rounded-xl border border-[#16294F] bg-[#0B152C] p-5 hover:border-[#3B82F6] hover:bg-[#0F1D3A] cursor-pointer space-y-2"
        >
          <Building2 className="h-5 w-5 text-[#38BDF8]" aria-hidden="true" />
          <p className="font-display text-sm font-semibold text-white">Nearby Hospitals</p>
          <p className="text-xs text-[#8DA4C8]">
            Browse demo trauma directory &amp; set preferred ER
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('police-stations')}
          className="text-left rounded-xl border border-[#16294F] bg-[#0B152C] p-5 hover:border-[#3B82F6] hover:bg-[#0F1D3A] cursor-pointer space-y-2"
        >
          <Siren className="h-5 w-5 text-[#38BDF8]" aria-hidden="true" />
          <p className="font-display text-sm font-semibold text-white">Police Stations</p>
          <p className="text-xs text-[#8DA4C8]">
            Highway patrol sectors and emergency dispatch codes
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenAlertDrill}
          className="text-left rounded-xl border border-[#1D3564] bg-[#0E1E40] p-5 hover:border-[#3B82F6] hover:bg-[#132752] cursor-pointer space-y-2"
        >
          <Activity className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />
          <p className="font-display text-sm font-semibold text-white">Run Alert Drill</p>
          <p className="text-xs text-[#94A9CA]">
            Test countdown modal &amp; log a simulated incident
          </p>
        </button>
      </section>
    </div>
  );
}
