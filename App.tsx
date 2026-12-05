import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertDrillModal, type AlertTriggerContext } from './components/AlertDrillModal';
import { AppShell } from './components/AppShell';
import { DEMO_LOGIN_EMAIL, DEMO_LOGIN_PASSWORD } from './data/demoData';
import {
  loadSavedLoginLocation,
  saveLoginLocation,
  useLoginLocation,
} from './hooks/useLoginLocation';
import { usePhoneSensors, type LiveImpactEvent } from './hooks/usePhoneSensors';
import { AccidentHistoryPage } from './pages/AccidentHistoryPage';
import { DashboardPage } from './pages/DashboardPage';
import { DrivingModePage } from './pages/DrivingModePage';
import { EmergencyContactsPage } from './pages/EmergencyContactsPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { LoginPage } from './pages/LoginPage';
import { NearbyHospitalsPage } from './pages/NearbyHospitalsPage';
import { PoliceStationsPage } from './pages/PoliceStationsPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { authService } from './services/authService';
import {
  createLiveSensorIncidentRecord,
  createSimulatedDrillRecord,
  dataService,
} from './services/dataService';
import { getFirebaseIntegrationStatus } from './services/firebaseConfig';
import type {
  AccidentRecord,
  AppPage,
  AuthenticatedPage,
  EmergencyContact,
  LoginLocationRecord,
  SafetySettings,
  UserProfile,
} from './types/safeguard';

const AUTH_PAGES: AuthenticatedPage[] = [
  'dashboard',
  'live-monitoring',
  'driving-mode',
  'accident-history',
  'emergency-contacts',
  'nearby-hospitals',
  'police-stations',
  'settings',
];

function isAuthenticatedPage(value: string): value is AuthenticatedPage {
  return AUTH_PAGES.includes(value as AuthenticatedPage);
}

function readInitialHashPage(): AppPage | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw === 'login' || raw === 'register' || isAuthenticatedPage(raw)) {
    return raw;
  }
  return null;
}

export default function App() {
  const firebaseStatus = useMemo(() => getFirebaseIntegrationStatus(), []);

  const [user, setUser] = useState<UserProfile | null>(() => {
    const existing = authService.getCurrentUser();
    if (existing) return existing;

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const res = authService.signIn(DEMO_LOGIN_EMAIL, DEMO_LOGIN_PASSWORD);
        if (res.ok && res.user) return res.user;
      }
    }
    return null;
  });

  const [page, setPage] = useState<AppPage>(() => {
    const hashPage = readInitialHashPage();
    if (user) {
      return hashPage && isAuthenticatedPage(hashPage) ? hashPage : 'dashboard';
    }
    return hashPage === 'register' ? 'register' : 'login';
  });

  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [accidents, setAccidents] = useState<AccidentRecord[]>([]);
  const [settings, setSettings] = useState<SafetySettings | null>(null);
  const [drillModalOpen, setDrillModalOpen] = useState(false);
  const [alertContext, setAlertContext] = useState<AlertTriggerContext>({ kind: 'drill' });
  const [loginLocation, setLoginLocation] = useState<LoginLocationRecord | null>(() =>
    loadSavedLoginLocation(),
  );

  // Dashboard refreshable live location (auto-detects only if user is signed in without a saved location)
  const { locationState: dashLocationState, detectLocation: detectDashboardLocation } =
    useLoginLocation(false);

  useEffect(() => {
    if (dashLocationState.record) {
      setLoginLocation(dashLocationState.record);
      saveLoginLocation(dashLocationState.record);
    }
  }, [dashLocationState.record]);

  const handleLiveImpactDetected = useCallback(
    (impact: LiveImpactEvent) => {
      if (!user) return;
      setAlertContext({
        kind: 'live-impact',
        peakG: impact.peakG,
        locationLabel: impact.locationLabel,
      });
      setDrillModalOpen(true);
    },
    [user],
  );

  const { sensors, startTracking, stopTracking, resetPeak } = usePhoneSensors({
    sensitivity: settings?.impactSensitivity ?? 'Balanced',
    onImpactDetected: handleLiveImpactDetected,
  });

  // Load user-scoped persisted safety state whenever signed-in user changes
  useEffect(() => {
    if (!user) {
      setContacts([]);
      setAccidents([]);
      setSettings(null);
      stopTracking();
      return;
    }

    const state = dataService.loadUserData(user.uid);
    setContacts(state.contacts);
    setAccidents(state.accidents);
    setSettings(state.settings);
  }, [user?.uid, stopTracking]);

  // Keep URL hash synced with current page for predictable browser navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const expectedHash = `#/${page}`;
    if (window.location.hash !== expectedHash) {
      window.history.replaceState(null, '', expectedHash);
    }
  }, [page]);

  useEffect(() => {
    const onHashChange = () => {
      const hashPage = readInitialHashPage();
      if (!hashPage) return;
      if (user && isAuthenticatedPage(hashPage)) {
        setPage(hashPage);
      } else if (!user && (hashPage === 'login' || hashPage === 'register')) {
        setPage(hashPage);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [user]);

  const handleOpenManualDrill = () => {
    setAlertContext({ kind: 'drill' });
    setDrillModalOpen(true);
  };

  const handleAuthSuccess = (
    authenticatedUser: UserProfile,
    capturedLocation: LoginLocationRecord | null,
  ) => {
    setUser(authenticatedUser);
    if (capturedLocation) {
      setLoginLocation(capturedLocation);
      saveLoginLocation(capturedLocation);
    }
    setPage('dashboard');
  };

  const handleSignOut = () => {
    stopTracking();
    authService.signOut();
    setUser(null);
    setDrillModalOpen(false);
    setPage('login');
  };

  const handleNavigate = (target: AuthenticatedPage) => {
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveContacts = (next: EmergencyContact[]) => {
    if (!user) return;
    setContacts(dataService.saveContacts(user.uid, next));
  };

  const handleUpdateSettings = (updates: Partial<SafetySettings>) => {
    if (!user || !settings) return;
    const merged: SafetySettings = { ...settings, ...updates };
    setSettings(dataService.saveSettings(user.uid, merged));
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = authService.updateProfile(user.uid, updates);
    if (updated) {
      setUser(updated);
    }
  };

  const handleUpdateAccident = (
    id: string,
    updates: Partial<Pick<AccidentRecord, 'status' | 'notes'>>,
  ) => {
    if (!user) return;
    setAccidents(dataService.updateAccident(user.uid, id, updates));
  };

  const handleResetDemoData = () => {
    if (!user) return;
    const fresh = dataService.resetDemoData(user.uid);
    setContacts(fresh.contacts);
    setAccidents(fresh.accidents);
    setSettings(fresh.settings);
  };

  const handleCompleteDrill = useCallback(
    (outcome: 'dispatched' | 'cancelled') => {
      if (!user || !settings) return;
      const record =
        alertContext.kind === 'live-impact'
          ? createLiveSensorIncidentRecord(
              contacts,
              alertContext.locationLabel,
              alertContext.peakG,
              outcome,
              settings.alertCountdownSeconds,
            )
          : createSimulatedDrillRecord(
              contacts,
              sensors.latitude !== null && sensors.longitude !== null
                ? `Live Phone GPS (${sensors.latitude.toFixed(5)}, ${sensors.longitude.toFixed(5)})`
                : 'Manual Simulation · No Live GPS Attached',
              outcome,
              settings.alertCountdownSeconds,
            );
      setAccidents(dataService.appendAccident(user.uid, record));
    },
    [user, settings, contacts, alertContext, sensors.latitude, sensors.longitude],
  );

  // Unauthenticated routes: Login & Registration
  if (!user) {
    if (page === 'register') {
      return (
        <RegisterPage
          onRegisterSuccess={handleAuthSuccess}
          onGoToLogin={() => setPage('login')}
        />
      );
    }

    return (
      <LoginPage
        onLoginSuccess={handleAuthSuccess}
        onGoToRegister={() => setPage('register')}
      />
    );
  }

  // Wait briefly for initial state hydration on first frame
  if (!settings) {
    return null;
  }

  const activeAuthPage: AuthenticatedPage = isAuthenticatedPage(page) ? page : 'dashboard';

  return (
    <>
      <AppShell
        currentPage={activeAuthPage}
        user={user}
        firebaseModeLabel={
          firebaseStatus.isConfigured ? 'Firebase Configured' : 'Demo Mode'
        }
        onNavigate={handleNavigate}
        onOpenAlertDrill={handleOpenManualDrill}
        onSignOut={handleSignOut}
      >
        {activeAuthPage === 'dashboard' && (
          <DashboardPage
            user={user}
            contacts={contacts}
            accidents={accidents}
            settings={settings}
            sensors={sensors}
            loginLocation={loginLocation}
            loginLocationState={dashLocationState}
            onRefreshLoginLocation={detectDashboardLocation}
            firebaseStatus={firebaseStatus}
            onNavigate={handleNavigate}
            onOpenAlertDrill={handleOpenManualDrill}
          />
        )}

        {activeAuthPage === 'live-monitoring' && (
          <LiveMonitoringPage
            sensors={sensors}
            settings={settings}
            onStartSensors={startTracking}
            onStopSensors={stopTracking}
            onResetPeak={resetPeak}
            onUpdateSettings={handleUpdateSettings}
            onOpenAlertDrill={handleOpenManualDrill}
            onOpenSettings={() => handleNavigate('settings')}
          />
        )}

        {activeAuthPage === 'driving-mode' && (
          <DrivingModePage
            user={user}
            contacts={contacts}
            settings={settings}
            sensors={sensors}
            onStartSensors={startTracking}
            onStopSensors={stopTracking}
            onUpdateSettings={handleUpdateSettings}
            onOpenAlertDrill={handleOpenManualDrill}
          />
        )}

        {activeAuthPage === 'accident-history' && (
          <AccidentHistoryPage
            accidents={accidents}
            onUpdateAccident={handleUpdateAccident}
            onOpenAlertDrill={handleOpenManualDrill}
          />
        )}

        {activeAuthPage === 'emergency-contacts' && (
          <EmergencyContactsPage
            contacts={contacts}
            onSaveContacts={handleSaveContacts}
          />
        )}

        {activeAuthPage === 'nearby-hospitals' && (
          <NearbyHospitalsPage
            preferredHospitalId={settings.preferredHospitalId}
            onSelectPreferredHospital={(id) =>
              handleUpdateSettings({ preferredHospitalId: id })
            }
            onOpenSettings={() => handleNavigate('settings')}
          />
        )}

        {activeAuthPage === 'police-stations' && (
          <PoliceStationsPage
            preferredPoliceStationId={settings.preferredPoliceStationId}
            onSelectPreferredPolice={(id) =>
              handleUpdateSettings({ preferredPoliceStationId: id })
            }
            onOpenSettings={() => handleNavigate('settings')}
          />
        )}

        {activeAuthPage === 'settings' && (
          <SettingsPage
            user={user}
            settings={settings}
            firebaseStatus={firebaseStatus}
            onUpdateProfile={handleUpdateProfile}
            onUpdateSettings={handleUpdateSettings}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </AppShell>

      <AlertDrillModal
        open={drillModalOpen}
        countdownSeconds={settings.alertCountdownSeconds}
        contacts={contacts}
        triggerContext={alertContext}
        onClose={() => setDrillModalOpen(false)}
        onCompleteDrill={handleCompleteDrill}
      />
    </>
  );
}
