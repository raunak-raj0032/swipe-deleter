import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Asset } from 'expo-media-library';
import { useSwipeSession } from '../src/hooks/useSwipeSession';
import { CardStack } from '../src/components/CardStack';
import { ActionButtons } from '../src/components/ActionButtons';
import { ProgressBar } from '../src/components/ProgressBar';

export default function SwipeScreen() {
  const router = useRouter();
  const { assetIds } = useLocalSearchParams<{ assetIds: string }>();
  const [assets, setAssets] = useState<Asset[] | null>(null);

  useEffect(() => {
    const ids: string[] = JSON.parse(assetIds ?? '[]');
    if (ids.length === 0) {
      router.replace('/');
      return;
    }
    // Asset constructor takes an ID and creates a lightweight instance
    const instances = ids.map((id) => new Asset(id));
    setAssets(instances);
  }, []);

  if (!assets) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E94057" />
        <Text style={styles.loadingText}>Loading photos…</Text>
      </View>
    );
  }

  return <SwipeSessionView assets={assets} />;
}

function SwipeSessionView({ assets }: { assets: Asset[] }) {
  const router = useRouter();
  const session = useSwipeSession(assets);

  useEffect(() => {
    if (session.sessionDone) {
      router.replace({
        pathname: '/results',
        params: {
          kept: String(session.keptAssets.length),
          pendingDeleteIds: JSON.stringify(session.pendingDeletes.map((a) => a.id)),
        },
      });
    }
  }, [session.sessionDone]);

  if (session.sessionDone) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#E94057" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ProgressBar current={session.reviewedCount} total={session.totalCount} />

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
  loading: {
    flex: 1,
    backgroundColor: '#0F0F0F',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: { color: '#666', fontSize: 14 },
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
