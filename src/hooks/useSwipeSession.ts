import { useState } from 'react';
import type { Asset } from 'expo-media-library';
import type { PhotoDecision, SwipeDecision } from '../types';

export function useSwipeSession(assets: Asset[]) {
  // Everything else is derived from this, so undo can't leave the state inconsistent.
  const [decisions, setDecisions] = useState<PhotoDecision[]>([]);

  const queue = assets.slice(decisions.length);

  function decide(asset: Asset, decision: SwipeDecision) {
    // Ignore repeat decisions, e.g. tapping a button while the card is still flying out.
    setDecisions((d) => (assets[d.length]?.id === asset.id ? [...d, { asset, decision }] : d));
  }

  function undo() {
    setDecisions((d) => d.slice(0, -1));
  }

  return {
    queue,
    currentAsset: queue[0] as Asset | undefined,
    totalCount: assets.length,
    reviewedCount: decisions.length,
    decide,
    undo,
    sessionDone: queue.length === 0,
    keptAssets: decisions.filter((d) => d.decision === 'keep').map((d) => d.asset),
    pendingDeletes: decisions.filter((d) => d.decision === 'delete').map((d) => d.asset),
    canUndo: decisions.length > 0,
  };
}
