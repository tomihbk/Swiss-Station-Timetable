import type { CallInfo, StopEvent } from '../api/types';

const at = (c?: CallInfo): number | undefined => {
  const iso = c?.time.estimated ?? c?.time.planned;
  return iso ? Date.parse(iso) : undefined;
};

/**
 * How far the vehicle is along its whole journey, 0 at the origin's departure and 1 at the
 * terminus' arrival, using real-time estimates when there are any. undefined when unknown.
 */
export function journeyProgress(event: StopEvent, now: number): number | undefined {
  if (event.cancelled) return undefined;
  const { origin, destination, stop } = event;
  // a journey that starts or ends at this stop only has this stop's time for that end
  const start = at(origin) ?? (origin?.id === stop.id ? at(stop) : undefined);
  const end = at(destination) ?? (destination?.id === stop.id ? at(stop) : undefined);
  if (start === undefined || end === undefined || end <= start) return undefined;
  return Math.min(1, Math.max(0, (now - start) / (end - start)));
}

/** Whole minutes until the event at this stop (estimated time when known); negative once gone. */
export function minutesUntil(event: StopEvent, now: number): number | undefined {
  const t = at(event.stop);
  return t === undefined ? undefined : Math.floor((t - now) / 60_000);
}
