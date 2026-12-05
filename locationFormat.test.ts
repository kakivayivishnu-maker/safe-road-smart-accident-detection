import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLoginLocationRecord,
  formatCoordinates,
  formatReverseGeocodePlace,
} from './locationFormat';

test('formatCoordinates formats N/S and E/W hemispheres cleanly', () => {
  assert.equal(formatCoordinates(17.385044, 78.486671), '17.38504° N, 78.48667° E');
  assert.equal(formatCoordinates(-33.8688, -151.2093), '33.86880° S, 151.20930° W');
});

test('formatReverseGeocodePlace composes concise deduplicated place names', () => {
  assert.equal(
    formatReverseGeocodePlace({
      suburb: 'Gachibowli',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India',
    }),
    'Gachibowli, Hyderabad, Telangana',
  );

  assert.equal(
    formatReverseGeocodePlace({
      suburb: 'Hyderabad',
      city: 'Hyderabad',
      country: 'India',
    }),
    'Hyderabad, India',
  );

  assert.equal(formatReverseGeocodePlace(null), null);
  assert.equal(formatReverseGeocodePlace({}), null);
});

test('buildLoginLocationRecord rounds accuracy and normalizes empty place names', () => {
  const rec = buildLoginLocationRecord(
    17.385044,
    78.486671,
    18.7,
    '  ',
    '2026-12-05T07:00:00.000Z',
  );
  assert.equal(rec.accuracyMeters, 19);
  assert.equal(rec.placeName, null);
  assert.equal(rec.latitude, 17.385044);
});
