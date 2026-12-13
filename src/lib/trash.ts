import { Platform } from 'react-native';
import { Asset } from 'expo-media-library';

// Android passes the URIs through a Binder transaction, which has a size limit.
const CHUNK_SIZE = 500;

export interface TrashResult {
  succeeded: Asset[];
  failed: Asset[];
}

/**
 * Deletes assets with as few system dialogs as possible. The system asks the user
 * to confirm each chunk, and a chunk is deleted in full or not at all.
 *
 * iOS moves photos to Recently Deleted. Android deletes them permanently.
 */
export async function trashAssets(assets: Asset[]): Promise<TrashResult> {
  // Before Android 11 there is no dialog, and the batch call hides individual failures.
  if (Platform.OS === 'android' && Platform.Version < 30) {
    const results = await Promise.allSettled(assets.map((a) => a.delete()));
    return {
      succeeded: assets.filter((_, i) => results[i].status === 'fulfilled'),
      failed: assets.filter((_, i) => results[i].status === 'rejected'),
    };
  }

  for (let i = 0; i < assets.length; i += CHUNK_SIZE) {
    try {
      await Asset.delete(assets.slice(i, i + CHUNK_SIZE));
    } catch {
      // Usually the user declined, so don't prompt again for the remaining chunks.
      return { succeeded: assets.slice(0, i), failed: assets.slice(i) };
    }
  }
  return { succeeded: assets, failed: [] };
}
