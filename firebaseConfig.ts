import type { FirebaseIntegrationStatus } from '../types/safeguard';

/**
 * Firebase Integration-Ready Configuration Module
 *
 * When real Firebase credentials are provided via Vite environment variables
 * (VITE_FIREBASE_*), the authService and dataService adapters can switch from
 * LocalDemoMode to Firebase Authentication & Cloud Firestore without changing
 * any UI component contracts.
 */
export const FIRESTORE_COLLECTIONS = {
  users: 'users',
  emergencyContacts: 'emergencyContacts',
  accidentLogs: 'accidentLogs',
  safetySettings: 'safetySettings',
} as const;

export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

function readEnv(key: string): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return (env?.[key] ?? '').trim();
}

export function getFirebaseClientConfig(): FirebaseClientConfig {
  return {
    apiKey: readEnv('VITE_FIREBASE_API_KEY'),
    authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN'),
    projectId: readEnv('VITE_FIREBASE_PROJECT_ID'),
    storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
    appId: readEnv('VITE_FIREBASE_APP_ID'),
  };
}

export function getFirebaseIntegrationStatus(): FirebaseIntegrationStatus {
  const config = getFirebaseClientConfig();
  const fields = [
    { key: 'VITE_FIREBASE_API_KEY', label: 'Firebase API Key', configured: Boolean(config.apiKey) },
    { key: 'VITE_FIREBASE_AUTH_DOMAIN', label: 'Auth Domain', configured: Boolean(config.authDomain) },
    { key: 'VITE_FIREBASE_PROJECT_ID', label: 'Project ID', configured: Boolean(config.projectId) },
    { key: 'VITE_FIREBASE_STORAGE_BUCKET', label: 'Storage Bucket', configured: Boolean(config.storageBucket) },
    {
      key: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
      label: 'Messaging Sender ID',
      configured: Boolean(config.messagingSenderId),
    },
    { key: 'VITE_FIREBASE_APP_ID', label: 'Firebase App ID', configured: Boolean(config.appId) },
  ];

  const configuredCount = fields.filter((field) => field.configured).length;
  const isConfigured = configuredCount === fields.length;

  return {
    mode: isConfigured ? 'firebase-configured' : 'local-demo',
    isConfigured,
    configuredCount,
    totalRequired: fields.length,
    fields,
    mapsApiConfigured: Boolean(readEnv('VITE_MAPS_API_KEY')),
  };
}
