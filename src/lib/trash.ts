import type { Asset } from 'expo-media-library';

export async function trashAssets(assets: Asset[]): Promise<{
  succeeded: Asset[];
  failed: Asset[];
}> {
  if (assets.length === 0) return { succeeded: [], failed: [] };

  const results = await Promise.allSettled(assets.map((a) => a.delete()));
  const succeeded: Asset[] = [];
  const failed: Asset[] = [];

  for (let i = 0; i < results.length; i++) {
    if (results[i].status === 'fulfilled') {
      succeeded.push(assets[i]);
    } else {
      failed.push(assets[i]);
    }
  }

  return { succeeded, failed };
}
