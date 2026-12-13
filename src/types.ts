import type { Asset } from 'expo-media-library';

export type FilterMode =
  | 'random-n'
  | 'album'
  | 'date-range'
  | 'largest-n'
  | 'month-year';

export interface FilterParams {
  mode: FilterMode;
  randomN?: number;
  albumId?: string;
  albumTitle?: string;
  dateStart?: Date;
  dateEnd?: Date;
  largestN?: number;
  month?: number;
  year?: number;
}

export type SwipeDecision = 'keep' | 'delete';

export interface PhotoDecision {
  asset: Asset;
  decision: SwipeDecision;
}
