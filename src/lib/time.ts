// Date helpers built on Intl, always rendered in Swiss local time regardless of the browser's zone.
export const SWISS_TZ = 'Europe/Zurich';

const timeFmt = new Intl.DateTimeFormat('de-CH', { timeZone: SWISS_TZ, hour: '2-digit', minute: '2-digit' });
const dateFmt = new Intl.DateTimeFormat('de-CH', { timeZone: SWISS_TZ, day: '2-digit', month: '2-digit', year: '2-digit' });
const partsFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: SWISS_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export const formatTime = (iso?: string): string => (iso ? timeFmt.format(new Date(iso)) : '–');

/** Operating days come as "YYYY-MM-DD" (no time): format without timezone shifting */
export const formatDay = (day?: string): string => {
  if (!day) return '–';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day);
  return m ? `${m[3]}.${m[2]}.${m[1].slice(2)}` : dateFmt.format(new Date(day));
};

/** Current Swiss wall time split for <input type="date"> and <input type="time"> */
export const swissNow = (date: Date = new Date()): { date: string; time: string } => {
  const p = Object.fromEntries(partsFmt.formatToParts(date).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
};

export const minutesBetween = (from?: string, to?: string): number | undefined =>
  from && to ? Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000) : undefined;

export const formatDuration = (minutes?: number): string | undefined => {
  if (minutes === undefined || minutes < 0) return undefined;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`;
};
