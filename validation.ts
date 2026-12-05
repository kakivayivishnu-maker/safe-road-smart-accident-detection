export interface FieldErrors {
  [field: string]: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d][\d\s\-()]{7,18}$/;

export function validateLoginForm(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export interface RegistrationInput {
  fullName: string;
  email: string;
  phone: string;
  vehicleModel: string;
  vehiclePlate: string;
  password: string;
  confirmPassword: string;
}

export function validateRegistrationForm(input: RegistrationInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!input.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.phone.trim()) {
    errors.phone = 'Emergency phone number is required.';
  } else if (!PHONE_PATTERN.test(input.phone.trim())) {
    errors.phone = 'Enter a valid phone number (8–19 digits/symbols).';
  }

  if (!input.password) {
    errors.password = 'Password is required.';
  } else if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export interface ContactFormInput {
  name: string;
  relationship: string;
  phone: string;
  email: string;
}

export function validateEmergencyContact(input: ContactFormInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Contact name is required.';
  }

  if (!input.relationship.trim()) {
    errors.relationship = 'Specify relationship (e.g., Parent, Spouse, Doctor).';
  }

  if (!input.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!PHONE_PATTERN.test(input.phone.trim())) {
    errors.phone = 'Enter a valid phone number.';
  }

  if (input.email.trim() && !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Enter a valid email address or leave blank.';
  }

  return errors;
}
