// Shared contract with the NestJS API (GET /v1/stations/search, GET /v1/stationboard).
// All timestamps are ISO-8601 strings in UTC.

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
  operatingDay?: string;
  line: {
    /** e.g. "IC 1", "S3", "Bus 7" */
    name: string;
    /** OJP PtMode: rail | bus | tram | metro | water | telecabin | funicular ... */
    mode: string;
    subMode?: string;
    /** e.g. "InterCity" */
    category?: string;
    /** e.g. "IC" */
    categoryShort?: string;
  };
  /** The requested stop: departure time for departure boards, arrival time for arrival boards */
  stop: CallInfo & {
    delayMinutes: number;
    platform: { planned?: string; estimated?: string; changed: boolean };
  };
  /** First stop of the journey (departure time) */
  origin?: CallInfo;
  /** Last stop of the journey (arrival time) */
  destination?: CallInfo;
}

export interface Stationboard {
  station: Station;
  type: BoardType;
  events: StopEvent[];
}

export interface StationboardQuery {
  stop: string;
  type: BoardType;
  limit: number;
  /** Local Swiss wall time "YYYY-MM-DDTHH:mm"; omitted = now */
  time?: string;
}
