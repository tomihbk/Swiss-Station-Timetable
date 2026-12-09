import type { Occupancy } from '../api/types';

// SIRI OccupancyLevel -> number of filled "seats" out of 3
const LEVELS: Record<string, { filled: number; label: string }> = {
  empty: { filled: 0, label: 'Empty' },
  manySeatsAvailable: { filled: 1, label: 'Low occupancy' },
  fewSeatsAvailable: { filled: 2, label: 'Medium occupancy' },
  standingRoomOnly: { filled: 3, label: 'High occupancy' },
  crushedStandingRoomOnly: { filled: 3, label: 'Very high occupancy' },
  full: { filled: 3, label: 'Full' },
};

const Seats = ({ cls, level }: { cls: string; level?: string }) => {
  const info = level ? LEVELS[level] : undefined;
  if (!info) return null;
  return (
    <span className="inline-flex items-center gap-1" title={`${cls} class: ${info.label}`} aria-label={`${cls} class: ${info.label}`}>
      <span className="text-xs font-semibold">{cls}</span>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`inline-block w-1.5 h-3 rounded-sm ${i < info.filled ? (info.filled === 3 ? 'bg-red-500' : 'bg-gray-700 dark:bg-gray-200') : 'bg-gray-300 dark:bg-gray-500'}`}
        />
      ))}
    </span>
  );
};

const OccupancyBadge = ({ occupancy }: { occupancy?: Occupancy }) => {
  if (!occupancy || (!occupancy.firstClass && !occupancy.secondClass)) return null;
  return (
    <div className="flex gap-3 justify-center mt-2">
      <Seats cls="1st" level={occupancy.firstClass} />
      <Seats cls="2nd" level={occupancy.secondClass} />
    </div>
  );
};

export default OccupancyBadge;
