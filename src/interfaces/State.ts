import { Race } from './Database';

export interface ListState {
  raceList: Race[];
  selectedRace: string;
}
