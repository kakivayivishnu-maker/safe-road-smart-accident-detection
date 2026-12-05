import type {
  AccidentRecord,
  EmergencyContact,
  HospitalDirectoryItem,
  HospitalSpecialty,
  ImpactSensitivity,
  IncidentSeverity,
  IncidentStatus,
  PoliceDivision,
  PoliceStationItem,
  SafetySettings,
  UserProfile,
} from '../types/safeguard';

export type AccidentFilterTab =
  | 'All'
  | 'Live Phone Sensor'
  | 'Demo Record'
  | 'Simulated Drill'
  | IncidentStatus;

export function filterAccidents(
  records: AccidentRecord[],
  query: string,
  tab: AccidentFilterTab,
  severity: IncidentSeverity | 'All',
): AccidentRecord[] {
  const q = query.trim().toLowerCase();
  return records.filter((item) => {
    const matchesTab =
      tab === 'All' ||
      item.source === tab ||
      item.status === tab;

    const matchesSeverity = severity === 'All' || item.severity === severity;

    const matchesQuery =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.locationLabel.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q);

    return matchesTab && matchesSeverity && matchesQuery;
  });
}

export function filterHospitals(
  items: HospitalDirectoryItem[],
  query: string,
  specialty: HospitalSpecialty | 'All',
  sortBy: 'distance' | 'name',
): HospitalDirectoryItem[] {
  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const matchesSpecialty = specialty === 'All' || item.specialty === specialty;
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      item.traumaLevel.toLowerCase().includes(q) ||
      item.capabilities.some((cap) => cap.toLowerCase().includes(q));
    return matchesSpecialty && matchesQuery;
  });

  return [...filtered].sort((a, b) =>
    sortBy === 'distance'
      ? a.demoDistanceKm - b.demoDistanceKm
      : a.name.localeCompare(b.name),
  );
}

export function filterPoliceStations(
  items: PoliceStationItem[],
  query: string,
  division: PoliceDivision | 'All',
  sortBy: 'distance' | 'name',
): PoliceStationItem[] {
  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const matchesDivision = division === 'All' || item.division === division;
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.jurisdiction.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      item.dispatchCode.toLowerCase().includes(q);
    return matchesDivision && matchesQuery;
  });

  return [...filtered].sort((a, b) =>
    sortBy === 'distance'
      ? a.demoDistanceKm - b.demoDistanceKm
      : a.name.localeCompare(b.name),
  );
}

export function formatElapsedDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((unit) => String(unit).padStart(2, '0')).join(':');
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function deriveDisplayNameFromEmail(email: string): string {
  const localPart = email.trim().split('@')[0] ?? '';
  const cleaned = localPart.replace(/[._-]+/g, ' ').replace(/\d+/g, ' ').trim();
  if (!cleaned) return 'SAFEGUARD Driver';
  return cleaned
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function getSensitivityThresholdG(sensitivity: ImpactSensitivity): string {
  switch (sensitivity) {
    case 'High':
      return '2.5G threshold (Urban & low-speed sensitive)';
    case 'Balanced':
      return '3.5G threshold (Recommended daily driving)';
    case 'Low':
      return '4.8G threshold (Severe impact only)';
  }
}

export interface ReadinessItem {
  id: string;
  label: string;
  detail: string;
  complete: boolean;
}

export function computeReadinessChecklist(
  user: UserProfile,
  contacts: EmergencyContact[],
  settings: SafetySettings,
  firebaseConfigured: boolean,
): ReadinessItem[] {
  const hasPrimaryContact = contacts.some((c) => c.isPrimary) && contacts.length > 0;
  const hasMedicalProfile = Boolean(
    user.bloodGroup && user.bloodGroup !== 'Not specified' && user.phone.trim(),
  );
  const hasPreferredServices = Boolean(
    settings.preferredHospitalId && settings.preferredPoliceStationId,
  );

  return [
    {
      id: 'contacts',
      label: 'Emergency contacts configured',
      detail:
        contacts.length > 0
          ? `${contacts.length} contact${contacts.length === 1 ? '' : 's'} ready for alert dispatch`
          : 'Add at least one primary emergency contact',
      complete: hasPrimaryContact,
    },
    {
      id: 'medical',
      label: 'Driver medical and vehicle profile',
      detail: hasMedicalProfile
        ? `Blood group ${user.bloodGroup} · ${user.vehiclePlate}`
        : 'Complete blood group and vehicle details in Settings',
      complete: hasMedicalProfile,
    },
    {
      id: 'services',
      label: 'Preferred hospital and police jurisdiction',
      detail: hasPreferredServices
        ? 'Preferred trauma center and patrol sector selected'
        : 'Select preferred hospital and police station from directories',
      complete: hasPreferredServices,
    },
    {
      id: 'firebase',
      label: 'Firebase cloud backend configuration',
      detail: firebaseConfigured
        ? 'Firebase project credentials detected'
        : 'Running in Local Demo Mode until Firebase keys are added',
      complete: firebaseConfigured,
    },
  ];
}
