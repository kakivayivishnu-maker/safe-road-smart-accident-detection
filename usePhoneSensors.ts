import { useCallback, useEffect, useRef, useState } from 'react';
import type { ImpactSensitivity } from '../types/safeguard';
import {
  computeGForce,
  computeMagnitudeMps2,
  computeTiltAngleDeg,
  isImpactThresholdExceeded,
  isRolloverRisk,
  mpsToKmh,
} from '../utils/sensorMath';

export type SensorStreamStatus =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'active'
  | 'no-hardware'
  | 'denied'
  | 'unsupported';

export interface SensorSamplePoint {
  timestamp: number;
  gForce: number;
}

export interface LivePhoneSensorsState {
  isTracking: boolean;
  motionStatus: SensorStreamStatus;
  orientationStatus: SensorStreamStatus;
  gpsStatus: SensorStreamStatus;
  motionError: string | null;
  gpsError: string | null;

  // Real Accelerometer values (m/s^2)
  accelX: number | null;
  accelY: number | null;
  accelZ: number | null;
  linearX: number | null;
  linearY: number | null;
  linearZ: number | null;
  totalG: number | null;
  linearG: number | null;
  peakG: number | null;

  // Real Gyroscope & Orientation values
  alpha: number | null; // Yaw / Compass (deg)
  beta: number | null; // Pitch (deg)
  gamma: number | null; // Roll (deg)
  rotAlpha: number | null; // deg/s
  rotBeta: number | null; // deg/s
  rotGamma: number | null; // deg/s
  tiltDeg: number | null;
  rolloverWarning: boolean;

  // Real GPS values
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  altitudeMeters: number | null;
  headingDeg: number | null;
  speedKmh: number | null;

  // Telemetry stats & waveform history (real received samples only)
  motionSampleCount: number;
  orientationSampleCount: number;
  lastMotionAt: string | null;
  lastGpsAt: string | null;
  gHistory: SensorSamplePoint[];
}

export interface LiveImpactEvent {
  peakG: number;
  locationLabel: string;
}

interface UsePhoneSensorsOptions {
  sensitivity: ImpactSensitivity;
  onImpactDetected?: (event: LiveImpactEvent) => void;
}

const INITIAL_STATE: LivePhoneSensorsState = {
  isTracking: false,
  motionStatus: 'idle',
  orientationStatus: 'idle',
  gpsStatus: 'idle',
  motionError: null,
  gpsError: null,
  accelX: null,
  accelY: null,
  accelZ: null,
  linearX: null,
  linearY: null,
  linearZ: null,
  totalG: null,
  linearG: null,
  peakG: null,
  alpha: null,
  beta: null,
  gamma: null,
  rotAlpha: null,
  rotBeta: null,
  rotGamma: null,
  tiltDeg: null,
  rolloverWarning: false,
  latitude: null,
  longitude: null,
  accuracyMeters: null,
  altitudeMeters: null,
  headingDeg: null,
  speedKmh: null,
  motionSampleCount: 0,
  orientationSampleCount: 0,
  lastMotionAt: null,
  lastGpsAt: null,
  gHistory: [],
};

const MAX_HISTORY_POINTS = 40;
const IMPACT_COOLDOWN_MS = 10000;

type PermissionRequestFn = () => Promise<'granted' | 'denied'>;

interface IOSDeviceEventConstructor {
  requestPermission?: PermissionRequestFn;
}

export function usePhoneSensors({
  sensitivity,
  onImpactDetected,
}: UsePhoneSensorsOptions) {
  const [sensors, setSensors] = useState<LivePhoneSensorsState>(INITIAL_STATE);

  const sensitivityRef = useRef(sensitivity);
  const onImpactRef = useRef(onImpactDetected);
  const watchIdRef = useRef<number | null>(null);
  const noHardwareTimerRef = useRef<number | null>(null);
  const motionListenerRef = useRef<((e: DeviceMotionEvent) => void) | null>(null);
  const orientationListenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);
  const lastImpactTriggerRef = useRef<number>(0);
  const lastUiCommitRef = useRef<number>(0);
  const latestCoordsRef = useRef<{ lat: number | null; lng: number | null }>({
    lat: null,
    lng: null,
  });

  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);

  useEffect(() => {
    onImpactRef.current = onImpactDetected;
  }, [onImpactDetected]);

  const stopTracking = useCallback(() => {
    if (motionListenerRef.current) {
      window.removeEventListener('devicemotion', motionListenerRef.current);
      motionListenerRef.current = null;
    }
    if (orientationListenerRef.current) {
      window.removeEventListener('deviceorientation', orientationListenerRef.current);
      orientationListenerRef.current = null;
    }
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (noHardwareTimerRef.current !== null) {
      window.clearTimeout(noHardwareTimerRef.current);
      noHardwareTimerRef.current = null;
    }

    setSensors((prev) => ({
      ...prev,
      isTracking: false,
      motionStatus: 'idle',
      orientationStatus: 'idle',
      gpsStatus: 'idle',
    }));
  }, []);

  const resetPeak = useCallback(() => {
    setSensors((prev) => ({
      ...prev,
      peakG: prev.totalG,
      gHistory: prev.totalG !== null ? [{ timestamp: Date.now(), gForce: prev.totalG }] : [],
    }));
  }, []);

  const startTracking = useCallback(async () => {
    // Capture iOS 13+ permission promises synchronously inside the user click gesture
    const hasMotionApi = typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
    const hasOrientationApi = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;

    const dmCtor = hasMotionApi
      ? (window.DeviceMotionEvent as unknown as IOSDeviceEventConstructor)
      : null;
    const doCtor = hasOrientationApi
      ? (window.DeviceOrientationEvent as unknown as IOSDeviceEventConstructor)
      : null;

    const motionPermPromise =
      dmCtor && typeof dmCtor.requestPermission === 'function'
        ? dmCtor.requestPermission().catch((err: unknown) => {
            throw err;
          })
        : null;

    const orientPermPromise =
      doCtor && typeof doCtor.requestPermission === 'function'
        ? doCtor.requestPermission().catch((err: unknown) => {
            throw err;
          })
        : null;

    // Clean any previous listeners now that iOS permission requests are initiated
    stopTracking();

    setSensors({
      ...INITIAL_STATE,
      isTracking: true,
      motionStatus: 'requesting',
      orientationStatus: 'requesting',
      gpsStatus: 'requesting',
    });

    let motionPermissionDenied = false;
    let orientationPermissionDenied = false;
    let permissionError: string | null = null;

    if (motionPermPromise || orientPermPromise) {
      const [mOutcome, oOutcome] = await Promise.allSettled([
        motionPermPromise ?? Promise.resolve('granted' as const),
        orientPermPromise ?? Promise.resolve('granted' as const),
      ]);

      if (mOutcome.status === 'fulfilled') {
        if (mOutcome.value !== 'granted') {
          motionPermissionDenied = true;
          permissionError =
            'Motion sensor permission was denied. Enable Motion & Orientation access in your phone browser settings.';
        }
      } else {
        motionPermissionDenied = true;
        permissionError =
          mOutcome.reason instanceof Error
            ? mOutcome.reason.message
            : 'Motion sensor permission requires HTTPS and user approval.';
      }

      if (oOutcome.status === 'fulfilled') {
        if (oOutcome.value !== 'granted') {
          orientationPermissionDenied = true;
        }
      } else {
        orientationPermissionDenied = true;
      }
    }

    // Attach real DeviceMotion listener whenever API is supported
    if (hasMotionApi) {
      const handleMotion = (event: DeviceMotionEvent) => {
        const ag = event.accelerationIncludingGravity;
        const lin = event.acceleration;
        const rot = event.rotationRate;

        const ax = typeof ag?.x === 'number' ? ag.x : null;
        const ay = typeof ag?.y === 'number' ? ag.y : null;
        const az = typeof ag?.z === 'number' ? ag.z : null;

        const lx = typeof lin?.x === 'number' ? lin.x : null;
        const ly = typeof lin?.y === 'number' ? lin.y : null;
        const lz = typeof lin?.z === 'number' ? lin.z : null;

        const totalMag = computeMagnitudeMps2(ax, ay, az);
        const linearMag = computeMagnitudeMps2(lx, ly, lz);
        const totalG = computeGForce(totalMag);
        const linearG = computeGForce(linearMag);

        const hasAnyValue =
          ax !== null ||
          ay !== null ||
          az !== null ||
          lx !== null ||
          ly !== null ||
          lz !== null ||
          typeof rot?.alpha === 'number';
        if (!hasAnyValue) return;

        const effectiveG = totalG ?? linearG;
        const now = Date.now();

        if (
          effectiveG !== null &&
          isImpactThresholdExceeded(effectiveG, sensitivityRef.current) &&
          now - lastImpactTriggerRef.current > IMPACT_COOLDOWN_MS
        ) {
          lastImpactTriggerRef.current = now;
          const coords = latestCoordsRef.current;
          const locationLabel =
            coords.lat !== null && coords.lng !== null
              ? `Live Phone GPS (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`
              : 'Live Phone Accelerometer · GPS Pending';
          onImpactRef.current?.({
            peakG: effectiveG,
            locationLabel,
          });
        }

        if (now - lastUiCommitRef.current < 65) return;
        lastUiCommitRef.current = now;

        setSensors((prev) => {
          const nextPeak =
            effectiveG !== null
              ? prev.peakG !== null
                ? Math.max(prev.peakG, effectiveG)
                : effectiveG
              : prev.peakG;

          const nextHistory =
            effectiveG !== null
              ? [...prev.gHistory, { timestamp: now, gForce: effectiveG }].slice(
                  -MAX_HISTORY_POINTS,
                )
              : prev.gHistory;

          return {
            ...prev,
            motionStatus: 'active',
            motionError: null,
            accelX: ax,
            accelY: ay,
            accelZ: az,
            linearX: lx,
            linearY: ly,
            linearZ: lz,
            totalG,
            linearG,
            peakG: nextPeak,
            rotAlpha: typeof rot?.alpha === 'number' ? rot.alpha : prev.rotAlpha,
            rotBeta: typeof rot?.beta === 'number' ? rot.beta : prev.rotBeta,
            rotGamma: typeof rot?.gamma === 'number' ? rot.gamma : prev.rotGamma,
            motionSampleCount: prev.motionSampleCount + 1,
            lastMotionAt: new Date(now).toISOString(),
            gHistory: nextHistory,
          };
        });
      };

      motionListenerRef.current = handleMotion;
      window.addEventListener('devicemotion', handleMotion);

      setSensors((prev) => ({
        ...prev,
        motionStatus: motionPermissionDenied ? 'denied' : 'listening',
        motionError: motionPermissionDenied ? permissionError : null,
      }));
    } else {
      setSensors((prev) => ({
        ...prev,
        motionStatus: 'unsupported',
        motionError: 'DeviceMotion API is not supported on this browser.',
      }));
    }

    // Attach real DeviceOrientation listener whenever API is supported
    if (hasOrientationApi) {
      const handleOrientation = (event: DeviceOrientationEvent) => {
        const a = typeof event.alpha === 'number' ? event.alpha : null;
        const b = typeof event.beta === 'number' ? event.beta : null;
        const g = typeof event.gamma === 'number' ? event.gamma : null;
        if (a === null && b === null && g === null) return;

        const tiltDeg = computeTiltAngleDeg(b, g);
        const rolloverWarning = isRolloverRisk(b, g);

        setSensors((prev) => ({
          ...prev,
          orientationStatus: 'active',
          alpha: a,
          beta: b,
          gamma: g,
          tiltDeg,
          rolloverWarning,
          orientationSampleCount: prev.orientationSampleCount + 1,
        }));
      };

      orientationListenerRef.current = handleOrientation;
      window.addEventListener('deviceorientation', handleOrientation);
      setSensors((prev) => ({
        ...prev,
        orientationStatus: orientationPermissionDenied ? 'denied' : 'listening',
      }));
    } else {
      setSensors((prev) => ({
        ...prev,
        orientationStatus: 'unsupported',
      }));
    }

    // Honest no-hardware fallback detector (after 2.5s of zero real IMU events)
    noHardwareTimerRef.current = window.setTimeout(() => {
      setSensors((prev) => {
        if (!prev.isTracking) return prev;
        return {
          ...prev,
          motionStatus: prev.motionStatus === 'listening' ? 'no-hardware' : prev.motionStatus,
          orientationStatus:
            prev.orientationStatus === 'listening' ? 'no-hardware' : prev.orientationStatus,
        };
      });
    }, 2500);

    // Attach real Browser / Phone GPS watchPosition
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setSensors((prev) => ({ ...prev, gpsStatus: 'listening', gpsError: null }));
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          latestCoordsRef.current = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setSensors((prev) => ({
            ...prev,
            gpsStatus: 'active',
            gpsError: null,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracyMeters: Math.round(position.coords.accuracy),
            altitudeMeters:
              typeof position.coords.altitude === 'number'
                ? Math.round(position.coords.altitude)
                : null,
            headingDeg:
              typeof position.coords.heading === 'number' && !Number.isNaN(position.coords.heading)
                ? Math.round(position.coords.heading)
                : null,
            speedKmh: mpsToKmh(position.coords.speed),
            lastGpsAt: new Date(position.timestamp).toISOString(),
          }));
        },
        (error) => {
          setSensors((prev) => ({
            ...prev,
            gpsStatus: 'denied',
            gpsError:
              error.message || 'Location permission was denied or unavailable on this device.',
          }));
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 3000 },
      );
    } else {
      setSensors((prev) => ({
        ...prev,
        gpsStatus: 'unsupported',
        gpsError: 'Geolocation API is unavailable in this browser.',
      }));
    }
  }, [stopTracking]);

  useEffect(() => {
    return () => {
      if (motionListenerRef.current) {
        window.removeEventListener('devicemotion', motionListenerRef.current);
      }
      if (orientationListenerRef.current) {
        window.removeEventListener('deviceorientation', orientationListenerRef.current);
      }
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (noHardwareTimerRef.current !== null) {
        window.clearTimeout(noHardwareTimerRef.current);
      }
    };
  }, []);

  return {
    sensors,
    startTracking,
    stopTracking,
    resetPeak,
  };
}
