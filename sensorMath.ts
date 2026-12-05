import type { ImpactSensitivity } from '../types/safeguard';

export const STANDARD_GRAVITY_MPS2 = 9.80665;
export const ROLLOVER_TILT_THRESHOLD_DEG = 65;

export function computeMagnitudeMps2(
  x: number | null | undefined,
  y: number | null | undefined,
  z: number | null | undefined,
): number | null {
  if (
    typeof x !== 'number' ||
    typeof y !== 'number' ||
    typeof z !== 'number' ||
    Number.isNaN(x) ||
    Number.isNaN(y) ||
    Number.isNaN(z)
  ) {
    return null;
  }
  return Math.sqrt(x * x + y * y + z * z);
}

export function computeGForce(magnitudeMps2: number | null): number | null {
  if (magnitudeMps2 === null || Number.isNaN(magnitudeMps2)) return null;
  return magnitudeMps2 / STANDARD_GRAVITY_MPS2;
}

export function getThresholdGValue(sensitivity: ImpactSensitivity): number {
  switch (sensitivity) {
    case 'High':
      return 2.5;
    case 'Balanced':
      return 3.5;
    case 'Low':
      return 4.8;
  }
}

export function isImpactThresholdExceeded(
  gForce: number | null,
  sensitivity: ImpactSensitivity,
): boolean {
  if (gForce === null || Number.isNaN(gForce)) return false;
  return gForce >= getThresholdGValue(sensitivity);
}

export function computeTiltAngleDeg(
  beta: number | null | undefined,
  gamma: number | null | undefined,
): number | null {
  const hasBeta = typeof beta === 'number' && !Number.isNaN(beta);
  const hasGamma = typeof gamma === 'number' && !Number.isNaN(gamma);
  if (!hasBeta && !hasGamma) return null;

  const absBeta = hasBeta ? Math.min(180, Math.abs(beta)) : 0;
  const absGamma = hasGamma ? Math.min(90, Math.abs(gamma)) : 0;
  return Math.max(absBeta, absGamma);
}

export function isRolloverRisk(
  beta: number | null | undefined,
  gamma: number | null | undefined,
): boolean {
  const tilt = computeTiltAngleDeg(beta, gamma);
  if (tilt === null) return false;
  return tilt >= ROLLOVER_TILT_THRESHOLD_DEG;
}

export function mpsToKmh(speedMps: number | null | undefined): number | null {
  if (typeof speedMps !== 'number' || Number.isNaN(speedMps) || speedMps < 0) {
    return null;
  }
  return Math.round(speedMps * 3.6);
}

export function formatSignedAxis(value: number | null, decimals = 2): string {
  if (value === null || Number.isNaN(value)) return '—';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}`;
}
