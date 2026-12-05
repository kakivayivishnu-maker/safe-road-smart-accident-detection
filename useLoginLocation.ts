import { useCallback, useEffect, useRef, useState } from 'react';
import type { LoginLocationRecord } from '../types/safeguard';
import {
  buildLoginLocationRecord,
  formatReverseGeocodePlace,
  type ReverseGeocodeAddress,
} from '../utils/locationFormat';

export type LoginLocationStatus =
  | 'idle'
  | 'detecting'
  | 'resolved'
  | 'denied'
  | 'unavailable';

export interface LoginLocationState {
  status: LoginLocationStatus;
  record: LoginLocationRecord | null;
  errorMessage: string | null;
}

const LAST_LOGIN_LOCATION_KEY = 'safeguard_last_login_location_v1';

export function loadSavedLoginLocation(): LoginLocationRecord | null {
  try {
    const raw = window.localStorage.getItem(LAST_LOGIN_LOCATION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LoginLocationRecord;
  } catch {
    return null;
  }
}

export function saveLoginLocation(record: LoginLocationRecord | null): void {
  try {
    if (!record) {
      window.localStorage.removeItem(LAST_LOGIN_LOCATION_KEY);
      return;
    }
    window.localStorage.setItem(LAST_LOGIN_LOCATION_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

async function reverseGeocodePlace(lat: number, lng: number): Promise<string | null> {
  if (typeof fetch !== 'function') return null;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 4000);

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat.toFixed(6),
    )}&lon=${encodeURIComponent(lng.toFixed(6))}&zoom=14&addressdetails=1`;

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) return null;
    const data = (await response.json()) as {
      address?: ReverseGeocodeAddress;
      display_name?: string;
    };
    return formatReverseGeocodePlace(data.address) ?? null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function useLoginLocation(autoDetect = true) {
  const [state, setState] = useState<LoginLocationState>({
    status: 'idle',
    record: null,
    errorMessage: null,
  });

  const activeRequestIdRef = useRef(0);

  const detectLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setState({
        status: 'unavailable',
        record: null,
        errorMessage: 'Geolocation is not supported in this browser.',
      });
      return;
    }

    const requestId = ++activeRequestIdRef.current;
    setState((prev) => ({
      ...prev,
      status: 'detecting',
      errorMessage: null,
    }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (requestId !== activeRequestIdRef.current) return;

        const { latitude, longitude, accuracy } = position.coords;
        const capturedAt = new Date(position.timestamp || Date.now()).toISOString();

        // Commit real coordinates immediately so UI responds with zero delay
        const initialRecord = buildLoginLocationRecord(
          latitude,
          longitude,
          accuracy,
          null,
          capturedAt,
        );

        setState({
          status: 'resolved',
          record: initialRecord,
          errorMessage: null,
        });

        // Resolve readable place name (locality, city, region) if network allows
        const placeName = await reverseGeocodePlace(latitude, longitude);
        if (requestId !== activeRequestIdRef.current || !placeName) return;

        const enriched = buildLoginLocationRecord(
          latitude,
          longitude,
          accuracy,
          placeName,
          capturedAt,
        );

        setState({
          status: 'resolved',
          record: enriched,
          errorMessage: null,
        });
      },
      (error) => {
        if (requestId !== activeRequestIdRef.current) return;
        setState({
          status: 'denied',
          record: null,
          errorMessage:
            error.code === 1
              ? 'Location access denied. Allow browser location to display your login place.'
              : error.message || 'Unable to determine live location on this device.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 },
    );
  }, []);

  useEffect(() => {
    if (autoDetect) {
      detectLocation();
    }
  }, [autoDetect, detectLocation]);

  return {
    locationState: state,
    detectLocation,
  };
}
