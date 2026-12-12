import type { CallInfo, StopEvent } from '../api/types';

/** The same station: ids can differ (stop place vs platform), so the name counts too. */
const sameStop = (a: CallInfo, b: CallInfo) => (!!a.id && a.id === b.id) || a.name === b.name;

/**
 * The stops a card shows, in order: origin, this stop, terminus. A trip that starts or ends here
 * gets two columns (this stop is its start or finish) instead of showing this station twice.
 */
export function cardStops(event: StopEvent): CallInfo[] {
  const { origin, destination, stop } = event;
  return [origin && !sameStop(origin, stop) ? origin : undefined, stop, destination && !sameStop(destination, stop) ? destination : undefined].filter(
    (c): c is CallInfo => !!c,
  );
}

const at = (c?: CallInfo): number | undefined => {
  const iso = c?.time.estimated ?? c?.time.planned;
  return iso ? Date.parse(iso) : undefined;
};

/**
 * How far the vehicle is from its origin to this stop: 1 once it has reached the board's station.
 * The list view uses it, where the terminus isn't the point. undefined when the journey starts here.
 */
export function approachProgress(event: StopEvent, now: number): number | undefined {
  if (event.cancelled || !event.origin || sameStop(event.origin, event.stop)) return undefined;
  const start = at(event.origin);
  const end = at(event.stop);
  if (start === undefined || end === undefined || end <= start) return undefined;
  return Math.min(1, Math.max(0, (now - start) / (end - start)));
}

/**
 * The desktop card's line: one marker per stop it shows (origin, this stop, terminus), evenly spaced
 * like the columns under it. progress is where the vehicle is between the markers, 0 at the first
 * and 1 at the last, so the dot reaches the middle marker when the vehicle reaches this stop.
 */
export function stopsProgress(event: StopEvent, now: number): { stops: number; progress?: number } {
  const calls = cardStops(event);
  const times = calls.map(at);
  if (event.cancelled || times.length < 2 || times.some((t, i) => t === undefined || (i > 0 && t < times[i - 1]!))) return { stops: calls.length };
  const n = times.length - 1;
  let progress = 1;
  for (let i = 0; i < n; i++) {
    const from = times[i]!;
    const to = times[i + 1]!;
    if (now < to) {
      progress = now <= from ? i / n : (i + (now - from) / (to - from)) / n;
      break;
    }
  }
  return { stops: calls.length, progress };
}

/** Whole minutes until the event at this stop (estimated time when known); negative once gone. */
export function minutesUntil(event: StopEvent, now: number): number | undefined {
  const t = at(event.stop);
  return t === undefined ? undefined : Math.floor((t - now) / 60_000);
}
