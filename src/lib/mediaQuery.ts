import { Query, Asset, Album, AssetField, MediaType } from 'expo-media-library';
import type { AlbumMetadata, AssetMetadata } from 'expo-media-library';
import { File } from 'expo-file-system';
import type { FilterParams } from '../types';

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function endOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

async function fileSize(asset: Asset): Promise<number> {
  try {
    return new File(await asset.getUri()).size ?? 0;
  } catch {
    return 0;
  }
}

async function fetchRandom(n: number): Promise<Asset[]> {
  const all = await new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .exe();
  return shuffleArray(all).slice(0, n);
}

async function fetchByAlbum(albumId: string): Promise<Asset[]> {
  return new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .album(new Album(albumId))
    .exe();
}

// CREATION_TIME is in milliseconds on both platforms, although the docs say seconds.
async function fetchByDateRange(start: Date, end: Date): Promise<Asset[]> {
  return new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .gte(AssetField.CREATION_TIME, start.getTime())
    .lte(AssetField.CREATION_TIME, end.getTime())
    .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
    .exe();
}

async function fetchLargest(n: number): Promise<Asset[]> {
  // MediaStore and PhotoKit can't sort by file size, and reading every file is slow in a
  // big library. Shortlist by pixel count, then rank the shortlist by actual size.
  const metadata = await new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .exeForMetadata();

  const pixels = (m: AssetMetadata) =>
    m.width && m.height ? m.width * m.height : Number.MAX_SAFE_INTEGER;
  const shortlist = metadata
    .sort((a, b) => pixels(b) - pixels(a))
    .slice(0, Math.max(1000, n * 5))
    .map((m) => new Asset(m.id));

  const BATCH = 20;
  const sized: { asset: Asset; size: number }[] = [];
  for (let i = 0; i < shortlist.length; i += BATCH) {
    const batch = shortlist.slice(i, i + BATCH);
    const sizes = await Promise.all(batch.map(fileSize));
    batch.forEach((asset, j) => sized.push({ asset, size: sizes[j] }));
  }

  return sized
    .sort((a, b) => b.size - a.size)
    .slice(0, n)
    .map((x) => x.asset);
}

async function fetchByMonthYear(month: number, year: number): Promise<Asset[]> {
  const start = new Date(year, month - 1, 1);
  const end = new Date(new Date(year, month, 1).getTime() - 1);
  return fetchByDateRange(start, end);
}

export async function fetchAssets(params: FilterParams): Promise<Asset[]> {
  switch (params.mode) {
    case 'random-n':
      return fetchRandom(params.randomN ?? 50);
    case 'album':
      return fetchByAlbum(params.albumId!);
    case 'date-range':
      return fetchByDateRange(startOfDay(params.dateStart!), endOfDay(params.dateEnd!));
    case 'largest-n':
      return fetchLargest(params.largestN ?? 20);
    case 'month-year':
      return fetchByMonthYear(params.month!, params.year!);
  }
}

export async function getAllAlbumsMetadata(): Promise<AlbumMetadata[]> {
  return Album.getAlbumsMetadata();
}
