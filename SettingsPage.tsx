import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Database,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  User,
} from 'lucide-react';
import { FIRESTORE_COLLECTIONS } from '../services/firebaseConfig';
import type {
  FirebaseIntegrationStatus,
  ImpactSensitivity,
  SafetySettings,
  UserProfile,
} from '../types/safeguard';
import { getSensitivityThresholdG } from '../utils/safetyLogic';

interface SettingsPageProps {
  user: UserProfile;
  settings: SafetySettings;
  firebaseStatus: FirebaseIntegrationStatus;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onUpdateSettings: (updates: Partial<SafetySettings>) => void;
  onResetDemoData: () => void;
}

type SettingsTab = 'profile' | 'alerts' | 'firebase' | 'about';

const BLOOD_GROUPS = ['Not specified', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export function SettingsPage({
  user,
  settings,
  firebaseStatus,
  onUpdateProfile,
  onUpdateSettings,
  onResetDemoData,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [vehicleModel, setVehicleModel] = useState(user.vehicleModel);
  const [vehiclePlate, setVehiclePlate] = useState(user.vehiclePlate);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup);
  const [medicalNotes, setMedicalNotes] = useState(user.medicalNotes);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onUpdateProfile({
      fullName: fullName.trim() || user.fullName,
      phone: phone.trim() || user.phone,
      vehicleModel: vehicleModel.trim() || 'Not specified',
      vehiclePlate: vehiclePlate.trim().toUpperCase() || 'Not specified',
      bloodGroup,
      medicalNotes: medicalNotes.trim(),
    });
    setSavedNotice('Driver and medical profile saved.');
    window.setTimeout(() => setSavedNotice(null), 3000);
  };

  const handleReset = () => {
    onResetDemoData();
    setConfirmReset(false);
    setSavedNotice('Demo contacts, incidents, and safety settings restored to defaults.');
    window.setTimeout(() => setSavedNotice(null), 3500);
  };

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof User }> = [
    { id: 'profile', label: 'Driver Profile', icon: User },
    { id: 'alerts', label: 'Alert Preferences', icon: Sliders },
    { id: 'firebase', label: 'Firebase Architecture', icon: Database },
    { id: 'about', label: 'About SAFEGUARD', icon: Shield },
  ];

  const sensitivities: ImpactSensitivity[] = ['High', 'Balanced', 'Low'];
  const countdowns: Array<10 | 15 | 30> = [10, 15, 30];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#38BDF8]">
          Account, Detection Thresholds &amp; Backend Integration
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
          Settings
        </h2>
      </div>

      {/* Tab Navigation */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0B152C] border border-[#16294F] w-fit"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#94A9CA] hover:text-white hover:bg-[#132447]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3 text-xs text-[#86EFAC]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Tab 1: Driver & Medical Profile */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-6 max-w-3xl"
        >
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Driver &amp; Medical Profile
            </h3>
            <p className="text-xs text-[#8DA4C8] mt-0.5">
              Displayed to first responders during emergency alert workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="set-fullname" className="block text-xs font-medium text-[#C5D5EE]">
                Full Name
              </label>
              <input
                id="set-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-email" className="block text-xs font-medium text-[#C5D5EE]">
                Account Email (Read-only)
              </label>
              <input
                id="set-email"
                type="email"
                value={user.email}
                disabled
                className="w-full rounded-lg border border-[#16294F] bg-[#081226] px-3.5 py-2.5 text-sm text-[#7D94BA] cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-phone" className="block text-xs font-medium text-[#C5D5EE]">
                Primary Phone
              </label>
              <input
                id="set-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-blood" className="block text-xs font-medium text-[#C5D5EE]">
                Blood Group
              </label>
              <select
                id="set-blood"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg} className="bg-[#0B152C]">
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-vehicle" className="block text-xs font-medium text-[#C5D5EE]">
                Vehicle Model
              </label>
              <input
                id="set-vehicle"
                type="text"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-plate" className="block text-xs font-medium text-[#C5D5EE]">
                Vehicle Registration Plate
              </label>
              <input
                id="set-plate"
                type="text"
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value)}
                className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="set-medical" className="block text-xs font-medium text-[#C5D5EE]">
              Medical Notes &amp; Allergies
            </label>
            <textarea
              id="set-medical"
              rows={3}
              value={medicalNotes}
              onChange={(e) => setMedicalNotes(e.target.value)}
              placeholder="List allergies, ongoing medications, or emergency instructions"
              className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3.5 py-2.5 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-2 border-t border-[#16294F]">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Alert Preferences */}
      {activeTab === 'alerts' && (
        <section className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-6 max-w-3xl">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Detection &amp; Alert Preferences
            </h3>
            <p className="text-xs text-[#8DA4C8] mt-0.5">
              Changes persist immediately across Live Monitoring and Driving Mode.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#C5D5EE]">Impact Sensitivity</p>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-[#060D1F] border border-[#16294F]">
              {sensitivities.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onUpdateSettings({ impactSensitivity: level })}
                  className={`rounded-md px-3 py-2 text-xs font-medium cursor-pointer ${
                    settings.impactSensitivity === level
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#94A9CA] hover:text-white hover:bg-[#132447]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#8DA4C8]">
              {getSensitivityThresholdG(settings.impactSensitivity)}
            </p>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#16294F]">
            <p className="text-xs font-medium text-[#C5D5EE]">Alert Cancel Countdown</p>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-[#060D1F] border border-[#16294F]">
              {countdowns.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onUpdateSettings({ alertCountdownSeconds: sec })}
                  className={`rounded-md px-3 py-2 text-xs font-mono font-medium tabular-nums cursor-pointer ${
                    settings.alertCountdownSeconds === sec
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#94A9CA] hover:text-white hover:bg-[#132447]'
                  }`}
                >
                  {sec} seconds
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#132447] pt-2 border-t border-[#16294F] text-sm">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-white">Auto-Notify Emergency Contacts</p>
                <p className="text-xs text-[#8DA4C8]">
                  Automatically notify priority contacts when countdown expires
                </p>
              </div>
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

            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-white">Driving Mode Audio Cues</p>
                <p className="text-xs text-[#8DA4C8]">
                  Enable audible check-in prompts in Driving Mode
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.drivingAudioCues}
                aria-label="Toggle driving mode audio cues"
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
          </div>
        </section>
      )}

      {/* Tab 3: Firebase Integration-Ready Architecture */}
      {activeTab === 'firebase' && (
        <div className="space-y-6 max-w-3xl">
          <section className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Firebase Integration Status
                </h3>
                <p className="text-xs text-[#8DA4C8] mt-0.5">
                  Configure Vite environment variables in <span className="font-mono">.env</span>{' '}
                  to transition from Local Demo Mode to Firebase Auth &amp; Firestore.
                </p>
              </div>
              <span className="font-mono text-xs text-[#38BDF8] tabular-nums whitespace-nowrap">
                {firebaseStatus.configuredCount}/{firebaseStatus.totalRequired} Configured
              </span>
            </div>

            <ul className="divide-y divide-[#132447] rounded-lg border border-[#16294F] bg-[#060D1F]">
              {firebaseStatus.fields.map((field) => (
                <li
                  key={field.key}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {field.configured ? (
                      <CheckCircle2 className="h-4 w-4 text-[#22C55E] shrink-0" aria-hidden="true" />
                    ) : (
                      <CircleDashed className="h-4 w-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-mono text-[#E6EEF9] truncate">{field.key}</span>
                  </div>
                  <span className={field.configured ? 'text-[#4ADE80]' : 'text-[#8DA4C8]'}>
                    {field.configured ? 'Configured' : 'Not set'}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-[#C5D5EE]">
                Prepared Firestore Collection Schema
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                {Object.values(FIRESTORE_COLLECTIONS).map((col) => (
                  <div
                    key={col}
                    className="rounded-lg border border-[#16294F] bg-[#060D1F] px-3 py-2 text-[#93C5FD]"
                  >
                    /{col}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-semibold text-white">
                Reset Local Demo Data
              </h4>
              <p className="text-xs text-[#8DA4C8]">
                Restores starter demo contacts, demo accident history records, and default alert
                settings.
              </p>
            </div>

            {confirmReset ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-[#294680] px-3 py-2 text-xs text-[#C5D5EE] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#B91C1C] cursor-pointer whitespace-nowrap"
                >
                  Confirm Reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#294680] bg-[#132447] px-4 py-2 text-xs font-medium text-white hover:border-[#3B82F6] cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            )}
          </section>
        </div>
      )}

      {/* Tab 4: About SAFEGUARD */}
      {activeTab === 'about' && (
        <section className="rounded-xl border border-[#16294F] bg-[#0B152C] p-6 space-y-5 max-w-3xl">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#38BDF8]">Application Information</p>
            <h3 className="font-display text-xl font-semibold text-white">
              SAFEGUARD – Smart Accident Detection System
            </h3>
          </div>

          <p className="text-sm leading-relaxed text-[#A5B8D8]">
            SAFEGUARD is designed to provide structured vehicle accident detection readiness,
            in-vehicle driving focus, priority emergency contact escalation, trauma center and
            police patrol directories, and auditable incident records using a modular Firebase
            integration-ready architecture.
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#16294F] text-xs">
            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-4 space-y-1">
              <dt className="text-[#8DA4C8]">Developer</dt>
              <dd className="text-sm font-medium text-white">Vishnu Vardhan</dd>
            </div>
            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-4 space-y-1">
              <dt className="text-[#8DA4C8]">Architecture</dt>
              <dd className="text-sm font-medium text-white">
                React · Modular Services · Firebase Ready
              </dd>
            </div>
            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-4 space-y-1">
              <dt className="text-[#8DA4C8]">Telemetry Policy</dt>
              <dd className="text-sm font-medium text-white">
                Honest Standby · Zero Synthetic Live GPS
              </dd>
            </div>
            <div className="rounded-lg border border-[#16294F] bg-[#060D1F] p-4 space-y-1">
              <dt className="text-[#8DA4C8]">Active Adapter</dt>
              <dd className="text-sm font-medium text-white">
                {firebaseStatus.isConfigured
                  ? 'Firebase Environment Configured'
                  : 'Local Demo Storage Adapter'}
              </dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}
