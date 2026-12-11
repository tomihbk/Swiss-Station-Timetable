import type { Formation, Language, NearbyStation, Station, Stationboard, StationboardQuery, StopEvent } from './types';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function get<T>(path: string, params: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') qs.set(k, String(v));
  const res = await fetch(`${API_URL}${path}?${qs}`, { headers: { Accept: 'application/json' }, signal });
  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      message = Array.isArray(body.message) ? body.message.join(', ') : (body.message ?? message);
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, message);
  }
  return res.json() as Promise<T>;
}

export const searchStations = (q: string, lang: Language, signal?: AbortSignal) =>
  get<Station[]>('/stations/search', { q, limit: 12, lang }, signal);

export const fetchNearbyStations = (lat: number, lon: number, lang: Language, signal?: AbortSignal) =>
  get<NearbyStation[]>('/stations/nearby', { lat: lat.toFixed(5), lon: lon.toFixed(5), limit: 8, lang }, signal);

/** Only contract fields are sent: the API rejects unknown query parameters. */
export const fetchStationboard = ({ stop, type, limit, time }: StationboardQuery, lang: Language, signal?: AbortSignal) =>
  get<Stationboard>('/stationboard', { stop, type, limit, time, lang }, signal);

/** Coach order of an event's train at the board's stop. */
export const fetchFormation = (event: StopEvent, stop: string, signal?: AbortSignal) =>
  get<Formation>(
    '/formation',
    { operator: event.line.operator, train: event.line.trainNumber, date: event.operatingDay, stop },
    signal,
  );
