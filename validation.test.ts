import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEmergencyContact,
  validateLoginForm,
  validateRegistrationForm,
} from './validation';

test('validateLoginForm rejects empty and malformed inputs', () => {
  const empty = validateLoginForm('', '');
  assert.ok(empty.email);
  assert.ok(empty.password);

  const badEmail = validateLoginForm('not-an-email', 'SafeDemo@123');
  assert.ok(badEmail.email);
  assert.equal(badEmail.password, undefined);

  const valid = validateLoginForm('demo@safeguard.com', 'SafeDemo@123');
  assert.deepEqual(valid, {});
});

test('validateRegistrationForm checks matching passwords and phone format', () => {
  const mismatch = validateRegistrationForm({
    fullName: 'Vishnu Vardhan',
    email: 'vishnu@safeguard.com',
    phone: '+91 98480 11220',
    vehicleModel: 'Sedan',
    vehiclePlate: 'TS-09-AB-1234',
    password: 'Password123!',
    confirmPassword: 'DifferentPassword',
  });
  assert.ok(mismatch.confirmPassword);

  const valid = validateRegistrationForm({
    fullName: 'Vishnu Vardhan',
    email: 'vishnu@safeguard.com',
    phone: '+91 98480 11220',
    vehicleModel: 'Sedan',
    vehiclePlate: 'TS-09-AB-1234',
    password: 'Password123!',
    confirmPassword: 'Password123!',
  });
  assert.deepEqual(valid, {});
});

test('validateEmergencyContact validates required fields and optional email', () => {
  const missing = validateEmergencyContact({
    name: '',
    relationship: '',
    phone: '123',
    email: 'bad-email',
  });
  assert.ok(missing.name);
  assert.ok(missing.relationship);
  assert.ok(missing.phone);
  assert.ok(missing.email);

  const validWithoutEmail = validateEmergencyContact({
    name: 'Ananya Rao',
    relationship: 'Sister',
    phone: '+91 98480 22310',
    email: '',
  });
  assert.deepEqual(validWithoutEmail, {});
});
