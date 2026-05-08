export interface ISSPosition {
  latitude: number;
  longitude: number;
  timestamp: number;
  speed?: number;
  locationName?: string;
}

export interface Astronaut {
  name: string;
  craft: string;
}

export interface ISSDataState {
  currentPosition: ISSPosition | null;
  trajectory: ISSPosition[];
  astronauts: Astronaut[];
  peopleCount: number;
  loading: boolean;
  error: string | null;
}
