export interface Race {
  id: string;
  name: string;
}

export interface RaceInfo {
  id: string;
  totalRacers: number;
  interimDownloads: number;
  intermediateDownloads: number;
  finalDownloads: number;
}

export interface Racer {
  id: string;
  bibNumber: number;
  racerName: string;
  cardNumber: number;
  teamName: string;
  categoryName: string;
  categoryId: string;
}

export interface RacerStatus {
  id: string;
  racerInfo: Racer;
  downloadStatus: string;
}

export interface RacerResult {
  id: string;
  bibNumber: number;
  racerName: string;
  teamName: string;
  [stageNumber: number]: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface CategoryWithStatus {
  id: string;
  name: string;
  totalRacers: number;
  interimDownloads: number;
  intermediateDownloads: number;
  finalDownloads: number;
}

export interface Stage {
  code: string;
  label: string;
}

export interface CategoryWithStages {
  id: string;
  name: string;
  stageList: Array<Stage>;
}

export interface Punch {
  id: string;
  cardNumber: number;
  controlCode: number;
  timeOfDay: Date;
}
