import type { LoginLocationRecord } from '../types/safeguard';

export interface ReverseGeocodeAddress {
  neighbourhood?: string;
  suburb?: string;
  road?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  country?: string;
}

export function formatCoordinates(latitude: number, longitude: number): string {
  const latDir = latitude >= 0 ? 'N' : 'S';
  const lngDir = longitude >= 0 ? 'E' : 'W';
  return `${Math.abs(latitude).toFixed(5)}° ${latDir}, ${Math.abs(longitude).toFixed(5)}° ${lngDir}`;
}

export function formatReverseGeocodePlace(
  address: ReverseGeocodeAddress | null | undefined,
): string | null {
  if (!address) return null;

  const locality = address.suburb || address.neighbourhood || address.road || '';
  const city = address.city || address.town || address.village || address.county || '';
  const region = address.state || '';
  const country = address.country || '';

  const parts: string[] = [];
  for (const raw of [locality, city, region, country]) {
    const trimmed = raw.trim();
    if (
      trimmed &&
      !parts.some((existing) => existing.toLowerCase() === trimmed.toLowerCase())
    ) {
      parts.push(trimmed);
    }
  }

  return parts.length > 0 ? parts.slice(0, 3).join(', ') : null;
}

export function buildLoginLocationRecord(
  latitude: number,
  longitude: number,
  accuracyMeters: number | null,
  placeName: string | null,
  capturedAtIso: string,
): LoginLocationRecord {
  return {
    latitude,
    longitude,
    accuracyMeters:
      typeof accuracyMeters === 'number' && !Number.isNaN(accuracyMeters)
        ? Math.round(accuracyMeters)
        : null,
    placeName: placeName?.trim() || null,
    capturedAt: capturedAtIso,
  };
}
