import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SAFETY_SETTINGS,
  DEMO_ACCIDENT_RECORDS,
  DEMO_EMERGENCY_CONTACTS,
  DEMO_HOSPITALS,
  DEMO_POLICE_STATIONS,
  DEMO_USER_PROFILE,
} from '../data/demoData';
import {
  computeReadinessChecklist,
  deriveDisplayNameFromEmail,
  filterAccidents,
  filterHospitals,
  filterPoliceStations,
  formatElapsedDuration,
  getInitials,
} from './safetyLogic';

test('formatElapsedDuration formats hours, minutes, and seconds cleanly', () => {
  assert.equal(formatElapsedDuration(0), '00:00:00');
  assert.equal(formatElapsedDuration(65), '00:01:05');
  assert.equal(formatElapsedDuration(3661), '01:01:01');
  assert.equal(formatElapsedDuration(-10), '00:00:00');
});

test('getInitials and deriveDisplayNameFromEmail format driver names cleanly', () => {
  assert.equal(getInitials('Vishnu Vardhan'), 'VV');
  assert.equal(getInitials('Ananya'), 'AN');
  assert.equal(getInitials('   '), 'SG');

  assert.equal(deriveDisplayNameFromEmail('vishnu.vardhan@gmail.com'), 'Vishnu Vardhan');
  assert.equal(deriveDisplayNameFromEmail('kakivayivishnu@gmail.com'), 'Kakivayivishnu');
  assert.equal(deriveDisplayNameFromEmail('12345@example.com'), 'SAFEGUARD Driver');
});

test('filterAccidents filters by search query, tab, and severity', () => {
  const all = filterAccidents(DEMO_ACCIDENT_RECORDS, '', 'All', 'All');
  assert.equal(all.length, DEMO_ACCIDENT_RECORDS.length);

  const highOnly = filterAccidents(DEMO_ACCIDENT_RECORDS, '', 'All', 'High');
  assert.equal(highOnly.length, 1);
  assert.equal(highOnly[0].severity, 'High');

  const queryMatch = filterAccidents(DEMO_ACCIDENT_RECORDS, 'Expressway', 'All', 'All');
  assert.equal(queryMatch.length, 1);
});

test('filterHospitals and filterPoliceStations sort and filter deterministically', () => {
  const traumaHospitals = filterHospitals(DEMO_HOSPITALS, '', '24/7 Trauma', 'distance');
  assert.equal(traumaHospitals.length, 2);
  assert.ok(traumaHospitals[0].demoDistanceKm <= traumaHospitals[1].demoDistanceKm);

  const highwayPatrol = filterPoliceStations(
    DEMO_POLICE_STATIONS,
    'Highway',
    'Highway Patrol',
    'distance',
  );
  assert.equal(highwayPatrol.length, 2);
  assert.ok(highwayPatrol[0].demoDistanceKm <= highwayPatrol[1].demoDistanceKm);
});

test('computeReadinessChecklist reflects contacts, profile, services, and firebase state', () => {
  const items = computeReadinessChecklist(
    DEMO_USER_PROFILE,
    DEMO_EMERGENCY_CONTACTS,
    DEFAULT_SAFETY_SETTINGS,
    false,
  );
  assert.equal(items.length, 4);
  assert.equal(items.find((i) => i.id === 'contacts')?.complete, true);
  assert.equal(items.find((i) => i.id === 'firebase')?.complete, false);
});
