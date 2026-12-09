import type { ComponentType, SVGProps } from 'react';
import BusIcon from '../images/bus.svg?react';
import ShipIcon from '../images/ship.svg?react';
import TelecabinIcon from '../images/telecabin.svg?react';
import MetroIcon from '../images/subway-alt.svg?react';
import TrainIcon from '../images/train.svg?react';

const ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  rail: TrainIcon,
  bus: BusIcon,
  coach: BusIcon,
  trolleyBus: BusIcon,
  telecabin: TelecabinIcon,
  funicular: TelecabinIcon,
  tram: MetroIcon,
  metro: MetroIcon,
  water: ShipIcon,
};

const TransportIcon = ({ mode, className }: { mode: string; className?: string }) => {
  const Icon = ICONS[mode] ?? TrainIcon;
  return <Icon className={className} role="img" aria-label={mode} />;
};

export default TransportIcon;
