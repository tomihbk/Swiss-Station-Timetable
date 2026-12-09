import type { BoardType, StationboardQuery } from '../api/types';

export const RESULT_OPTIONS = [5, 10, 20, 30, 50] as const;
export const DEFAULT_LIMIT = 10;

/** The board query lives in the URL (/trips?stop=…&name=…&type=…&limit=…&time=…) so boards are shareable. */
export interface BoardParams extends StationboardQuery {
  name?: string;
}

export function toSearchParams(p: BoardParams): URLSearchParams {
  const qs = new URLSearchParams({ stop: p.stop, type: p.type, limit: String(p.limit) });
  if (p.name) qs.set('name', p.name);
  if (p.time) qs.set('time', p.time);
  return qs;
}

export function fromSearchParams(qs: URLSearchParams): BoardParams | null {
  const stop = qs.get('stop');
  if (!stop) return null;
  const type: BoardType = qs.get('type') === 'arrival' ? 'arrival' : 'departure';
  const limit = Number(qs.get('limit'));
  const time = qs.get('time');
  return {
    stop,
    type,
    limit: Number.isInteger(limit) && limit > 0 && limit <= 50 ? limit : DEFAULT_LIMIT,
    name: qs.get('name') ?? undefined,
    time: time && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time) ? time : undefined,
  };
}
