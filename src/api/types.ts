// Mirror of the API contract (cff-departure-arrival-dashboard-api/src/stationboard/stationboard.types.ts).
// Keep in sync. All timestamps are ISO-8601 UTC strings.

export type BoardType = 'departure' | 'arrival';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Station {
  id: string;
  name: string;
  coordinates?: Coordinates;
  modes?: string[];
}

export interface NearbyStation extends Station {
  coordinates: Coordinates;
  /** Metres from the searched position */
  distance: number;
}

export interface EventTime {
  planned?: string;
  estimated?: string;
}

export interface CallInfo {
  id?: string;
  name: string;
  time: EventTime;
}

export interface StopEvent {
  id: string;
  cancelled: boolean;
  /** Service runs on a changed route (e.g. diversion) */
  deviation: boolean;
  operatingDay?: string;
  journeyRef?: string;
  line: {
    name: string;
    mode: string;
    subMode?: string;
    category?: string;
    categoryShort?: string;
    trainNumber?: string;
    /** Transport company number, e.g. "11" for SBB */
    operator?: string;
  };
  stop: CallInfo & {
    delayMinutes: number;
    platform: { planned?: string; estimated?: string; changed: boolean };
  };
  origin?: CallInfo;
  destination?: CallInfo;
  /** Stops on this trip's route it won't serve (detour, skipped stop); may be absent from older API versions */
  skippedStops?: string[];
  /** Service attributes, e.g. "Low-floor access", "2nd class only" */
  notices: string[];
  /** Ids into Stationboard.situations */
  situationIds: string[];
  /** GET /formation may have this train's coach order */
  coachOrder?: boolean;
}

export interface Situation {
  id: string;
  severity?: string;
  cause?: string;
  planned?: boolean;
  summary?: string;
  reason?: string;
  description?: string[];
  consequence?: string[];
  recommendation?: string[];
  duration?: string;
}

export interface Stationboard {
  station: Station;
  type: BoardType;
  events: StopEvent[];
  situations: Situation[];
}

export type Language = 'en' | 'de' | 'fr' | 'it';

// Coach order (cff-departure-arrival-dashboard-api/src/formation/formation.types.ts)
export type VehicleKind = 'coach' | 'locomotive' | 'restaurant' | 'sleeper' | 'couchette' | 'luggage' | 'gap' | 'parked';
export type VehicleOffer = 'wheelchair' | 'bike' | 'bikeReservation' | 'stroller' | 'lowFloor' | 'family' | 'business';

export interface Vehicle {
  kind: VehicleKind;
  classes: (1 | 2)[];
  number?: number;
  sectors: string[];
  closed: boolean;
  groups: boolean;
  unstaffed: boolean;
  offers: VehicleOffer[];
  noPassageBefore: boolean;
  noPassageAfter: boolean;
  /** Set when the train splits */
  destination?: string;
}

export interface Formation {
  trainNumber: string;
  operator: string;
  stop: { uic: number; name: string; track?: string };
  sectors: string[];
  /** Platform order; gaps are platform length the train does not use */
  vehicles: Vehicle[];
}

export interface StationboardQuery {
  stop: string;
  type: BoardType;
  limit: number;
  /** Local Swiss wall time "YYYY-MM-DDTHH:mm"; omitted = now */
  time?: string;
}
