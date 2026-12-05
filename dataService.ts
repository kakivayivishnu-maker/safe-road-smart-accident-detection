import {
  DEFAULT_SAFETY_SETTINGS,
  DEMO_ACCIDENT_RECORDS,
  DEMO_EMERGENCY_CONTACTS,
} from '../data/demoData';
import type {
  AccidentRecord,
  EmergencyContact,
  IncidentStatus,
  SafetySettings,
} from '../types/safeguard';

export interface UserSafetyState {
  contacts: EmergencyContact[];
  accidents: AccidentRecord[];
  settings: SafetySettings;
}

/**
 * Clean Firestore-ready data repository interface.
 * Mirrors collections: users/{uid}/emergencyContacts, users/{uid}/accidentLogs, users/{uid}/safetySettings
 */
export interface SafetyDataRepository {
  loadUserData(uid: string): UserSafetyState;
  saveContacts(uid: string, contacts: EmergencyContact[]): EmergencyContact[];
  saveAccidents(uid: string, accidents: AccidentRecord[]): AccidentRecord[];
  saveSettings(uid: string, settings: SafetySettings): SafetySettings;
  appendAccident(uid: string, record: AccidentRecord): AccidentRecord[];
  updateAccident(
    uid: string,
    id: string,
    updates: Partial<Pick<AccidentRecord, 'status' | 'notes'>>,
  ): AccidentRecord[];
  resetDemoData(uid: string): UserSafetyState;
}

function getStorageKey(uid: string, collection: string): string {
  return `safeguard_${uid}_${collection}_v1`;
}

function readCollection<T>(uid: string, collection: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(getStorageKey(uid, collection));
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeCollection<T>(uid: string, collection: string, value: T): void {
  try {
    window.localStorage.setItem(getStorageKey(uid, collection), JSON.stringify(value));
  } catch {
    // Ignore storage write errors
  }
}

class LocalDemoDataRepository implements SafetyDataRepository {
  loadUserData(uid: string): UserSafetyState {
    return {
      contacts: readCollection<EmergencyContact[]>(uid, 'contacts', DEMO_EMERGENCY_CONTACTS),
      accidents: readCollection<AccidentRecord[]>(uid, 'accidents', DEMO_ACCIDENT_RECORDS),
      settings: readCollection<SafetySettings>(uid, 'settings', DEFAULT_SAFETY_SETTINGS),
    };
  }

  saveContacts(uid: string, contacts: EmergencyContact[]): EmergencyContact[] {
    writeCollection(uid, 'contacts', contacts);
    return contacts;
  }

  saveAccidents(uid: string, accidents: AccidentRecord[]): AccidentRecord[] {
    writeCollection(uid, 'accidents', accidents);
    return accidents;
  }

  saveSettings(uid: string, settings: SafetySettings): SafetySettings {
    writeCollection(uid, 'settings', settings);
    return settings;
  }

  appendAccident(uid: string, record: AccidentRecord): AccidentRecord[] {
    const current = readCollection<AccidentRecord[]>(uid, 'accidents', DEMO_ACCIDENT_RECORDS);
    const next = [record, ...current];
    writeCollection(uid, 'accidents', next);
    return next;
  }

  updateAccident(
    uid: string,
    id: string,
    updates: Partial<Pick<AccidentRecord, 'status' | 'notes'>>,
  ): AccidentRecord[] {
    const current = readCollection<AccidentRecord[]>(uid, 'accidents', DEMO_ACCIDENT_RECORDS);
    const next = current.map((item) => (item.id === id ? { ...item, ...updates } : item));
    writeCollection(uid, 'accidents', next);
    return next;
  }

  resetDemoData(uid: string): UserSafetyState {
    writeCollection(uid, 'contacts', DEMO_EMERGENCY_CONTACTS);
    writeCollection(uid, 'accidents', DEMO_ACCIDENT_RECORDS);
    writeCollection(uid, 'settings', DEFAULT_SAFETY_SETTINGS);
    return {
      contacts: [...DEMO_EMERGENCY_CONTACTS],
      accidents: [...DEMO_ACCIDENT_RECORDS],
      settings: { ...DEFAULT_SAFETY_SETTINGS },
    };
  }
}

export const dataService: SafetyDataRepository = new LocalDemoDataRepository();

export function createSimulatedDrillRecord(
  contacts: EmergencyContact[],
  locationText: string,
  outcome: 'dispatched' | 'cancelled',
  countdownSeconds: number,
): AccidentRecord {
  const notified =
    outcome === 'dispatched'
      ? contacts.length > 0
        ? contacts.slice(0, 2).map((c) => `${c.name} (Simulated)`)
        : ['No contacts configured']
      : ['None (Cancelled during drill)'];

  const status: IncidentStatus = outcome === 'dispatched' ? 'Simulated' : 'False Alarm';

  return {
    id: `DRILL-${Math.floor(1000 + Math.random() * 9000)}`,
    occurredAt: new Date().toISOString(),
    title:
      outcome === 'dispatched'
        ? 'Emergency Alert Workflow Drill (Simulated)'
        : 'Cancelled Emergency Alert Drill (Simulated)',
    locationLabel: locationText,
    severity: outcome === 'dispatched' ? 'High' : 'Low',
    status,
    source: 'Simulated Drill',
    impactThresholdNote: `Manual user drill · Countdown configured to ${countdownSeconds}s`,
    responseTimeLabel:
      outcome === 'dispatched'
        ? 'Drill confirmed by user'
        : 'Cancelled before dispatch',
    notifiedContacts: notified,
    notes:
      outcome === 'dispatched'
        ? 'Manually triggered simulation drill to verify SAFEGUARD alert routing and contact priority.'
        : 'Manually triggered simulation drill cancelled by driver before alert dispatch.',
  };
}

export function createLiveSensorIncidentRecord(
  contacts: EmergencyContact[],
  locationText: string,
  peakG: number,
  outcome: 'dispatched' | 'cancelled',
  countdownSeconds: number,
): AccidentRecord {
  const notified =
    outcome === 'dispatched'
      ? contacts.length > 0
        ? contacts.slice(0, 2).map((c) => `${c.name} (Alert Preview)`)
        : ['No contacts configured']
      : ['None (Cancelled by driver)'];

  const status: IncidentStatus = outcome === 'dispatched' ? 'Under Review' : 'False Alarm';

  return {
    id: `IMP-${Math.floor(1000 + Math.random() * 9000)}`,
    occurredAt: new Date().toISOString(),
    title:
      outcome === 'dispatched'
        ? `Phone Accelerometer Impact (${peakG.toFixed(2)}G)`
        : `Cancelled Phone Sensor Alert (${peakG.toFixed(2)}G)`,
    locationLabel: locationText,
    severity: peakG >= 4.0 ? 'High' : 'Moderate',
    status,
    source: 'Live Phone Sensor',
    impactThresholdNote: `Measured ${peakG.toFixed(2)}G via phone DeviceMotion · ${countdownSeconds}s window`,
    responseTimeLabel:
      outcome === 'dispatched'
        ? 'Escalated after countdown'
        : 'Cancelled before dispatch',
    notifiedContacts: notified,
    notes:
      outcome === 'dispatched'
        ? 'Detected by live phone accelerometer threshold crossing. External SMS/call gateway requires backend integration.'
        : 'Phone accelerometer threshold crossing cancelled by user during check-in countdown.',
  };
}
