import { Query, Asset, Album, AssetField, MediaType } from 'expo-media-library';
import type { AlbumMetadata } from 'expo-media-library';
import type { FilterParams } from '../types';

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function fetchRandom(n: number): Promise<Asset[]> {
  const all = await new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .exe();
  return shuffleArray(all).slice(0, n);
}

async function fetchByAlbum(albumId: string): Promise<Asset[]> {
  const albumMetas = await Album.getAlbumsMetadata();
  const meta = albumMetas.find((m) => m.id === albumId);
  if (!meta) return [];
  const album = await Album.get(meta.title);
  if (!album) return [];
  return new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .album(album)
    .exe();
}

async function fetchByDateRange(start: Date, end: Date): Promise<Asset[]> {
  return new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .gte(AssetField.CREATION_TIME, start.getTime() / 1000)
    .lte(AssetField.CREATION_TIME, end.getTime() / 1000)
    .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
    .exe();
}

async function fetchLargest(n: number): Promise<Asset[]> {
  const assets = await new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .limit(200)
    .exe();

  const BATCH = 20;
  const withSize: Array<{ asset: Asset; fileSize: number }> = [];

  for (let i = 0; i < assets.length; i += BATCH) {
    const batch = assets.slice(i, i + BATCH);
    const infos = await Promise.all(batch.map((a) => a.getInfo()));
    for (let j = 0; j < infos.length; j++) {
      withSize.push({ asset: batch[j], fileSize: 0 });
    }
  }

  return withSize.slice(0, n).map((x) => x.asset);
}

async function fetchByMonthYear(month: number, year: number): Promise<Asset[]> {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  return fetchByDateRange(start, end);
}

export async function fetchAssets(params: FilterParams): Promise<Asset[]> {
  switch (params.mode) {
    case 'random-n':
      return fetchRandom(params.randomN ?? 50);
    case 'album':
      return fetchByAlbum(params.albumId!);
    case 'date-range':
      return fetchByDateRange(params.dateStart!, params.dateEnd!);
    case 'largest-n':
      return fetchLargest(params.largestN ?? 20);
    case 'month-year':
      return fetchByMonthYear(params.month!, params.year!);
  }
}

export async function getAllAlbumsMetadata(): Promise<AlbumMetadata[]> {
  return Album.getAlbumsMetadata();
}
