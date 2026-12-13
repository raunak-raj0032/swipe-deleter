import { useState } from 'react';
import type { Asset } from 'expo-media-library';
import { trashAssets } from '../lib/trash';

export function useTrash() {
  const [isDeleting, setIsDeleting] = useState(false);

  async function batchDelete(assets: Asset[]): Promise<{ deleted: number; failed: number }> {
    if (assets.length === 0) return { deleted: 0, failed: 0 };
    setIsDeleting(true);
    try {
      const { succeeded, failed } = await trashAssets(assets);
      return { deleted: succeeded.length, failed: failed.length };
    } finally {
      setIsDeleting(false);
    }
  }

  return { batchDelete, isDeleting };
}
