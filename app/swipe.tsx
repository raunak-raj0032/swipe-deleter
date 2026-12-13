import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Asset } from 'expo-media-library';
import { useSwipeSession } from '../src/hooks/useSwipeSession';
import { CardStack } from '../src/components/CardStack';
import { ActionButtons } from '../src/components/ActionButtons';
import { ReviewSummary } from '../src/components/ReviewSummary';
import { ProgressBar } from '../src/components/ProgressBar';

export default function SwipeScreen() {
  const { assetIds } = useLocalSearchParams<{ assetIds: string }>();
  // Asset constructor takes an ID and creates a lightweight instance
  const [assets] = useState(() =>
    (JSON.parse(assetIds ?? '[]') as string[]).map((id) => new Asset(id))
  );

  if (assets.length === 0) return <Redirect href="/" />;

  return <SwipeSessionView assets={assets} />;
}

function SwipeSessionView({ assets }: { assets: Asset[] }) {
  const router = useRouter();
  const session = useSwipeSession(assets);

  const [finishedEarly, setFinishedEarly] = useState(false);

  function handleConfirm() {
    router.replace({
      pathname: '/results',
      params: {
        kept: String(session.keptAssets.length),
        pendingDeleteIds: JSON.stringify(session.pendingDeletes.map((a) => a.id)),
      },
    });
  }

  if (session.sessionDone || finishedEarly) {
    return (
      <SafeAreaView style={styles.safe}>
        <ReviewSummary
          keptCount={session.keptAssets.length}
          deleteCount={session.pendingDeletes.length}
          remainingCount={session.queue.length}
          onConfirm={handleConfirm}
          onBack={() => (session.sessionDone ? session.undo() : setFinishedEarly(false))}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={session.reviewedCount} total={session.totalCount} />
      {session.canUndo && (
        <Pressable
          style={styles.finish}
          onPress={() => setFinishedEarly(true)}
          accessibilityRole="button"
        >
          <Text style={styles.finishText}>Finish now</Text>
        </Pressable>
      )}

      <View style={styles.stackArea}>
        <CardStack
          queue={session.queue}
          onSwipeLeft={(asset) => session.decide(asset, 'delete')}
          onSwipeRight={(asset) => session.decide(asset, 'keep')}
        />
      </View>

      <View style={styles.hintRow}>
        <Text style={styles.hintLeft}>✕ Delete</Text>
        <Text style={styles.hintRight}>Keep ♥</Text>
      </View>

      <ActionButtons
        onDelete={() => session.currentAsset && session.decide(session.currentAsset, 'delete')}
        onKeep={() => session.currentAsset && session.decide(session.currentAsset, 'keep')}
        onUndo={session.undo}
        canUndo={session.canUndo}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0F0F0F' },
  finish: { alignSelf: 'flex-end', paddingHorizontal: 20, paddingVertical: 8 },
  finishText: { color: '#aaa', fontSize: 14, fontWeight: '600' },
  stackArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    marginBottom: 4,
  },
  hintLeft: { color: '#E94057', fontSize: 13, fontWeight: '600' },
  hintRight: { color: '#4CAF50', fontSize: 13, fontWeight: '600' },
});
