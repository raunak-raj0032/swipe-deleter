import { useState } from 'react';
import type { Asset } from 'expo-media-library';
import { trashAssets } from '../lib/trash';
import type { TrashResult } from '../lib/trash';

export function useTrash() {
  const [isDeleting, setIsDeleting] = useState(false);

  async function batchDelete(assets: Asset[]): Promise<TrashResult> {
    setIsDeleting(true);
    try {
      return await trashAssets(assets);
    } finally {
      setIsDeleting(false);
    }
  }

  return { batchDelete, isDeleting };
}
