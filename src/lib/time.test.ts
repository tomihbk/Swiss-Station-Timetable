import { formatDay, formatDuration, formatTime, minutesBetween, swissNow } from './time';

describe('time helpers', () => {
  it('formats UTC timestamps in Swiss time (winter = UTC+1)', () => {
    expect(formatTime('2026-12-09T17:05:00Z')).toBe('18:05');
  });
  it('formats UTC timestamps in Swiss time (summer = UTC+2)', () => {
    expect(formatTime('2026-07-01T06:00:00Z')).toBe('08:00');
  });
  it('formats operating days without timezone shifting', () => {
    expect(formatDay('2026-12-09')).toBe('09.12.26');
  });
  it('splits Swiss wall time', () => {
    expect(swissNow(new Date('2026-12-31T23:30:00Z'))).toEqual({ date: '2027-01-01', time: '00:30' });
  });
  it('computes durations', () => {
    expect(minutesBetween('2026-12-09T10:00:00Z', '2026-12-09T11:25:00Z')).toBe(85);
    expect(formatDuration(85)).toBe('1 h 25 min');
    expect(formatDuration(60)).toBe('1 h');
    expect(formatDuration(7)).toBe('7 min');
    expect(formatDuration(undefined)).toBeUndefined();
  });
});
