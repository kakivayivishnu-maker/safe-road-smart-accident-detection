import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STANDARD_GRAVITY_MPS2,
  computeGForce,
  computeMagnitudeMps2,
  computeTiltAngleDeg,
  formatSignedAxis,
  getThresholdGValue,
  isImpactThresholdExceeded,
  isRolloverRisk,
  mpsToKmh,
} from './sensorMath';

test('computeMagnitudeMps2 and computeGForce calculate gravity and impact accurately', () => {
  const restMag = computeMagnitudeMps2(0, 0, STANDARD_GRAVITY_MPS2);
  assert.ok(restMag !== null);
  assert.ok(Math.abs(restMag - STANDARD_GRAVITY_MPS2) < 1e-6);

  const restG = computeGForce(restMag);
  assert.ok(restG !== null);
  assert.ok(Math.abs(restG - 1.0) < 1e-6);

  assert.equal(computeMagnitudeMps2(null, 0, 0), null);
  assert.equal(computeGForce(null), null);
});

test('isImpactThresholdExceeded evaluates sensitivity presets deterministically', () => {
  assert.equal(getThresholdGValue('High'), 2.5);
  assert.equal(getThresholdGValue('Balanced'), 3.5);
  assert.equal(getThresholdGValue('Low'), 4.8);

  assert.equal(isImpactThresholdExceeded(2.6, 'High'), true);
  assert.equal(isImpactThresholdExceeded(2.6, 'Balanced'), false);
  assert.equal(isImpactThresholdExceeded(3.6, 'Balanced'), true);
  assert.equal(isImpactThresholdExceeded(4.9, 'Low'), true);
  assert.equal(isImpactThresholdExceeded(null, 'High'), false);
});

test('computeTiltAngleDeg and isRolloverRisk detect steep phone orientation angles', () => {
  assert.equal(computeTiltAngleDeg(12, -18), 18);
  assert.equal(isRolloverRisk(12, -18), false);
  assert.equal(isRolloverRisk(72, 10), true);
  assert.equal(computeTiltAngleDeg(null, null), null);
});

test('mpsToKmh and formatSignedAxis handle valid and null values cleanly', () => {
  assert.equal(mpsToKmh(10), 36);
  assert.equal(mpsToKmh(0), 0);
  assert.equal(mpsToKmh(-1), null);
  assert.equal(mpsToKmh(null), null);

  assert.equal(formatSignedAxis(1.234), '+1.23');
  assert.equal(formatSignedAxis(-0.5), '-0.50');
  assert.equal(formatSignedAxis(null), '—');
});
