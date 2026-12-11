import type { StopEvent } from '../api/types';
import { approachProgress, minutesUntil, stopsProgress } from './progress';

const event: StopEvent = {
  id: '1',
  cancelled: false,
  deviation: false,
  notices: [],
  situationIds: [],
  line: { name: 'IC1', mode: 'rail' },
  stop: { id: 'bern', name: 'Bern', time: { planned: '2026-12-11T10:00:00Z' }, delayMinutes: 0, platform: { changed: false } },
  origin: { id: 'geneve', name: 'Genève', time: { planned: '2026-12-11T09:00:00Z' } },
  destination: { id: 'zurich', name: 'Zürich HB', time: { planned: '2026-12-11T11:00:00Z' } },
};
const t = (hhmm: string) => Date.parse(`2026-12-11T${hhmm}:00Z`);

describe('approachProgress', () => {
  it('runs from the origin departure to this stop', () => {
    expect(approachProgress(event, t('08:30'))).toBe(0);
    expect(approachProgress(event, t('09:30'))).toBe(0.5);
    expect(approachProgress(event, t('10:30'))).toBe(1);
  });

  it('is unknown when the journey starts here', () => {
    expect(approachProgress({ ...event, origin: { id: 'bern', name: 'Bern', time: {} } }, t('09:30'))).toBeUndefined();
  });
});

describe('stopsProgress', () => {
  it('reaches the middle marker when the vehicle reaches this stop', () => {
    expect(stopsProgress(event, t('08:30'))).toEqual({ stops: 3, progress: 0 });
    expect(stopsProgress(event, t('09:30'))).toEqual({ stops: 3, progress: 0.25 });
    expect(stopsProgress(event, t('10:00'))).toEqual({ stops: 3, progress: 0.5 });
    expect(stopsProgress(event, t('10:15'))).toEqual({ stops: 3, progress: 0.625 });
    expect(stopsProgress(event, t('11:30'))).toEqual({ stops: 3, progress: 1 });
  });

  it('has two markers, start and finish, when the trip starts here', () => {
    // OJP may give the origin as the stop place while this call is a platform: same station
    const fromHere = { ...event, origin: { id: 'ch:1:sloid:7000', name: 'Bern', time: {} } };
    expect(stopsProgress(fromHere, t('10:30'))).toEqual({ stops: 2, progress: 0.5 });
  });

  it('has two markers when this stop is the terminus', () => {
    const toHere = { ...event, destination: { id: 'bern', name: 'Bern', time: {} } };
    expect(stopsProgress(toHere, t('09:30'))).toEqual({ stops: 2, progress: 0.5 });
  });

  it('keeps the markers but no progress for cancelled trips', () => {
    expect(stopsProgress({ ...event, cancelled: true }, t('10:00'))).toEqual({ stops: 3 });
  });
});

describe('minutesUntil', () => {
  it('counts down to the estimated time', () => {
    expect(minutesUntil(event, t('09:52'))).toBe(8);
    const late = { ...event, stop: { ...event.stop, time: { planned: '2026-12-11T10:00:00Z', estimated: '2026-12-11T10:05:00Z' } } };
    expect(minutesUntil(late, t('10:00'))).toBe(5);
    expect(minutesUntil(event, t('10:01'))).toBe(-1);
  });
});
