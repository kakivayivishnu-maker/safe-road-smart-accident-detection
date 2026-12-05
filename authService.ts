import {
  DEMO_LOGIN_EMAIL,
  DEMO_LOGIN_PASSWORD,
  DEMO_USER_PROFILE,
} from '../data/demoData';
import type { StoredAccount, UserProfile } from '../types/safeguard';
import { deriveDisplayNameFromEmail } from '../utils/safetyLogic';

const ACCOUNTS_KEY = 'safeguard_accounts_v1';
const SESSION_KEY = 'safeguard_session_uid_v1';

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  vehicleModel: string;
  vehiclePlate: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  user?: UserProfile;
  error?: string;
}

/**
 * Clean authentication repository contract designed to support swapping
 * LocalDemoAuthRepository with Firebase Auth (signInWithEmailAndPassword /
 * createUserWithEmailAndPassword / onAuthStateChanged).
 */
export interface AuthRepository {
  getCurrentUser(): UserProfile | null;
  signIn(email: string, password: string): AuthResult;
  register(payload: RegisterPayload): AuthResult;
  updateProfile(uid: string, updates: Partial<UserProfile>): UserProfile | null;
  signOut(): void;
}

function encodeDemoCredential(raw: string): string {
  // Demo-only local obfuscation; real Firebase Auth handles secure password hashing server-side.
  return `demo_local::${raw}`;
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredAccount[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hasDemo = parsed.some(
          (acc) => acc.email.toLowerCase() === DEMO_LOGIN_EMAIL.toLowerCase(),
        );
        if (hasDemo) {
          return parsed;
        }
      }
    }
  } catch {
    // Fallback to fresh demo seed if storage is unavailable or corrupted
  }

  const seeded: StoredAccount[] = [
    {
      ...DEMO_USER_PROFILE,
      passwordHash: encodeDemoCredential(DEMO_LOGIN_PASSWORD),
    },
  ];
  saveAccounts(seeded);
  return seeded;
}

function saveAccounts(accounts: StoredAccount[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota issues in restricted environments
  }
}

function toPublicProfile(account: StoredAccount): UserProfile {
  const { passwordHash: _ignored, ...profile } = account;
  return profile;
}

class LocalDemoAuthRepository implements AuthRepository {
  getCurrentUser(): UserProfile | null {
    try {
      const sessionUid = window.localStorage.getItem(SESSION_KEY);
      if (!sessionUid) return null;
      const accounts = loadAccounts();
      const found = accounts.find((acc) => acc.uid === sessionUid);
      return found ? toPublicProfile(found) : null;
    } catch {
      return null;
    }
  }

  signIn(email: string, password: string): AuthResult {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = loadAccounts();
    const found = accounts.find((acc) => acc.email.toLowerCase() === normalizedEmail);

    if (found) {
      if (found.passwordHash !== encodeDemoCredential(password)) {
        return {
          ok: false,
          error:
            normalizedEmail === DEMO_LOGIN_EMAIL
              ? `Incorrect password for demo account. Use ${DEMO_LOGIN_PASSWORD}.`
              : 'Incorrect password for this account. Please check your password and try again.',
        };
      }

      try {
        window.localStorage.setItem(SESSION_KEY, found.uid);
      } catch {
        // Ignore storage error
      }
      return { ok: true, user: toPublicProfile(found) };
    }

    // In Local Demo Mode (before Firebase Auth is connected), allow any user
    // to sign in directly with their own email and password by creating their local profile.
    const newAccount: StoredAccount = {
      uid: `user-${normalizedEmail.replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
      fullName: deriveDisplayNameFromEmail(normalizedEmail),
      email: normalizedEmail,
      phone: '',
      vehicleModel: 'Not specified',
      vehiclePlate: 'Not specified',
      bloodGroup: 'Not specified',
      medicalNotes: '',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
      passwordHash: encodeDemoCredential(password),
    };

    const nextAccounts = [...accounts, newAccount];
    saveAccounts(nextAccounts);
    try {
      window.localStorage.setItem(SESSION_KEY, newAccount.uid);
    } catch {
      // Ignore storage error
    }

    return { ok: true, user: toPublicProfile(newAccount) };
  }

  register(payload: RegisterPayload): AuthResult {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const accounts = loadAccounts();
    const exists = accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail);

    if (exists) {
      return {
        ok: false,
        error: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const newAccount: StoredAccount = {
      uid: `user-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim(),
      vehicleModel: payload.vehicleModel.trim() || 'Not specified',
      vehiclePlate: payload.vehiclePlate.trim().toUpperCase() || 'Not specified',
      bloodGroup: 'Not specified',
      medicalNotes: '',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
      passwordHash: encodeDemoCredential(payload.password),
    };

    const nextAccounts = [...accounts, newAccount];
    saveAccounts(nextAccounts);
    try {
      window.localStorage.setItem(SESSION_KEY, newAccount.uid);
    } catch {
      // Ignore storage error
    }

    return { ok: true, user: toPublicProfile(newAccount) };
  }

  updateProfile(uid: string, updates: Partial<UserProfile>): UserProfile | null {
    const accounts = loadAccounts();
    const index = accounts.findIndex((acc) => acc.uid === uid);
    if (index === -1) return null;

    const updated: StoredAccount = {
      ...accounts[index],
      ...updates,
      uid: accounts[index].uid,
      email: accounts[index].email,
      passwordHash: accounts[index].passwordHash,
    };

    const next = [...accounts];
    next[index] = updated;
    saveAccounts(next);
    return toPublicProfile(updated);
  }

  signOut(): void {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage error
    }
  }
}

export const authService: AuthRepository = new LocalDemoAuthRepository();
