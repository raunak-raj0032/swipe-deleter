import { usePermissions } from 'expo-media-library';
import type { Asset, AlbumMetadata } from 'expo-media-library';
import { fetchAssets, getAllAlbumsMetadata } from '../lib/mediaQuery';
import type { FilterParams } from '../types';

export function useMediaLibraryPermission() {
  return usePermissions({ granularPermissions: ['photo'] });
}

export async function loadAssets(params: FilterParams): Promise<Asset[]> {
  return fetchAssets(params);
}

export async function loadAlbums(): Promise<AlbumMetadata[]> {
  return getAllAlbumsMetadata();
}
