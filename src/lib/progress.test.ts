import type { StopEvent } from '../api/types';
import { journeyProgress, minutesUntil } from './progress';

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

describe('journeyProgress', () => {
  it('runs from the origin departure to the terminus arrival', () => {
    expect(journeyProgress(event, t('08:30'))).toBe(0);
    expect(journeyProgress(event, t('09:30'))).toBe(0.25);
    expect(journeyProgress(event, t('10:00'))).toBe(0.5);
    expect(journeyProgress(event, t('11:30'))).toBe(1);
  });

  it('follows real-time estimates', () => {
    const late = { ...event, destination: { ...event.destination!, time: { planned: '2026-12-11T11:00:00Z', estimated: '2026-12-11T13:00:00Z' } } };
    expect(journeyProgress(late, t('11:00'))).toBe(0.5);
  });

  it('uses this stop when the journey starts here', () => {
    const fromHere = { ...event, origin: { id: 'bern', name: 'Bern', time: {} } };
    expect(journeyProgress(fromHere, t('10:30'))).toBe(0.5);
  });

  it('is unknown for cancelled trips or missing times', () => {
    expect(journeyProgress({ ...event, cancelled: true }, t('10:00'))).toBeUndefined();
    expect(journeyProgress({ ...event, destination: { name: 'Zürich HB', time: {} } }, t('10:00'))).toBeUndefined();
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
