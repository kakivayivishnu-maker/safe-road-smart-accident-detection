export type AppPage =
  | 'login'
  | 'register'
  | 'dashboard'
  | 'live-monitoring'
  | 'driving-mode'
  | 'accident-history'
  | 'emergency-contacts'
  | 'nearby-hospitals'
  | 'police-stations'
  | 'settings';

export type AuthenticatedPage = Exclude<AppPage, 'login' | 'register'>;

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  vehicleModel: string;
  vehiclePlate: string;
  bloodGroup: string;
  medicalNotes: string;
  isDemoAccount: boolean;
  createdAt: string;
}

export interface StoredAccount extends UserProfile {
  passwordHash: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  priority: 1 | 2 | 3;
  notifyBySms: boolean;
  notifyByCall: boolean;
  isPrimary: boolean;
  isDemo: boolean;
}

export type IncidentSeverity = 'High' | 'Moderate' | 'Low';
export type IncidentStatus = 'Resolved' | 'False Alarm' | 'Under Review' | 'Simulated';
export type IncidentSource = 'Demo Record' | 'Simulated Drill' | 'Live Phone Sensor';

export interface AccidentRecord {
  id: string;
  occurredAt: string;
  title: string;
  locationLabel: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  source: IncidentSource;
  impactThresholdNote: string;
  responseTimeLabel: string;
  notifiedContacts: string[];
  notes: string;
}

export type HospitalSpecialty = '24/7 Trauma' | 'Cardiac Care' | 'Emergency ER';

export interface HospitalDirectoryItem {
  id: string;
  name: string;
  specialty: HospitalSpecialty;
  traumaLevel: string;
  address: string;
  phone: string;
  demoDistanceKm: number;
  demoEtaMinutes: number;
  capabilities: string[];
  isDemo: true;
}

export type PoliceDivision = 'Highway Patrol' | 'Traffic Division' | 'Central Precinct';

export interface PoliceStationItem {
  id: string;
  name: string;
  division: PoliceDivision;
  jurisdiction: string;
  address: string;
  helpline: string;
  dispatchCode: string;
  demoDistanceKm: number;
  demoEtaMinutes: number;
  isDemo: true;
}

export type ImpactSensitivity = 'High' | 'Balanced' | 'Low';

export interface SafetySettings {
  impactSensitivity: ImpactSensitivity;
  alertCountdownSeconds: 10 | 15 | 30;
  autoNotifyContacts: boolean;
  drivingAudioCues: boolean;
  autoReplyWhileDriving: boolean;
  preferredHospitalId: string | null;
  preferredPoliceStationId: string | null;
}

export interface BrowserLocationSnapshot {
  status: 'idle' | 'requesting' | 'available' | 'denied' | 'unavailable';
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  speedMps: number | null;
  updatedAt: string | null;
  errorMessage: string | null;
}

export interface FirebaseEnvField {
  key: string;
  label: string;
  configured: boolean;
}

export interface FirebaseIntegrationStatus {
  mode: 'local-demo' | 'firebase-configured';
  isConfigured: boolean;
  configuredCount: number;
  totalRequired: number;
  fields: FirebaseEnvField[];
  mapsApiConfigured: boolean;
}

export interface LoginLocationRecord {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  placeName: string | null;
  capturedAt: string;
}
