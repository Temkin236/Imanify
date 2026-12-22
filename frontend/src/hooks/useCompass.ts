import { useCallback, useEffect, useRef, useState } from 'react';

type AppleEvent = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
type PermissionedEvent = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

export type CompassState = 'off' | 'waiting' | 'live' | 'denied' | 'unsupported';

const NO_READING_MS = 4000;

/**
 * The heading reported by the device's own sensor. Readings that are not tied to
 * north are ignored, because they would point the needle in a made-up direction.
 */
export function useCompass() {
  const [state, setState] = useState<CompassState>('off');
  const [heading, setHeading] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const stop = useRef<() => void>(() => undefined);

  const start = useCallback(async () => {
    if (!('DeviceOrientationEvent' in window)) return setState('unsupported');
    const ask = (DeviceOrientationEvent as PermissionedEvent).requestPermission;
    if (ask) {
      const answer = await ask.call(DeviceOrientationEvent).catch(() => 'denied' as const);
      if (answer !== 'granted') return setState('denied');
    }
    stop.current();
    setState('waiting');

    const onReading = (event: Event) => {
      const reading = event as AppleEvent;
      let next: number | null = null;
      if (typeof reading.webkitCompassHeading === 'number') {
        next = reading.webkitCompassHeading;
        setAccuracy(reading.webkitCompassAccuracy ?? null);
      } else if (reading.alpha !== null && (event.type === 'deviceorientationabsolute' || reading.absolute)) {
        next = 360 - reading.alpha + (window.screen.orientation?.angle ?? 0);
      }
      if (next === null) return;
      window.clearTimeout(timer);
      setHeading((next + 360) % 360);
      setState('live');
    };
    const timer = window.setTimeout(() => setState('unsupported'), NO_READING_MS);
    const type = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(type, onReading);
    stop.current = () => {
      window.clearTimeout(timer);
      window.removeEventListener(type, onReading);
    };
  }, []);

  useEffect(() => () => stop.current(), []);
  return { state, heading, accuracy, start };
}
