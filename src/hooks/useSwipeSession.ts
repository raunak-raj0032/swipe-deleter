import { useState, useMemo } from 'react';
import type { Asset } from 'expo-media-library';
import type { PhotoDecision, SwipeDecision } from '../types';

export function useSwipeSession(initialQueue: Asset[]) {
  const [queue, setQueue] = useState<Asset[]>(initialQueue);
  const [decisions, setDecisions] = useState<PhotoDecision[]>([]);
  const [keptAssets, setKeptAssets] = useState<Asset[]>([]);
  const [pendingDeletes, setPendingDeletes] = useState<Asset[]>([]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const totalCount = useMemo(() => initialQueue.length, []);

  const currentAsset = queue[0];
  const sessionDone = queue.length === 0;

  function decide(asset: Asset, decision: SwipeDecision) {
    setQueue((q) => q.slice(1));
    setDecisions((d) => [...d, { asset, decision }]);
    if (decision === 'keep') {
      setKeptAssets((k) => [...k, asset]);
    } else {
      setPendingDeletes((p) => [...p, asset]);
    }
  }

  function undo() {
    if (decisions.length === 0) return;
    const last = decisions[decisions.length - 1];
    setDecisions((d) => d.slice(0, -1));
    setQueue((q) => [last.asset, ...q]);
    if (last.decision === 'keep') {
      setKeptAssets((k) => k.filter((a) => a.id !== last.asset.id));
    } else {
      setPendingDeletes((p) => p.filter((a) => a.id !== last.asset.id));
    }
  }

  return {
    queue,
    currentAsset,
    totalCount,
    reviewedCount: decisions.length,
    decide,
    undo,
    sessionDone,
    keptAssets,
    pendingDeletes,
    canUndo: decisions.length > 0,
  };
}
