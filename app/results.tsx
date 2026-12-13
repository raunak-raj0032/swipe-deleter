import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Asset } from 'expo-media-library';
import { useTrash } from '../src/hooks/useTrash';

export default function ResultsScreen() {
  const router = useRouter();
  const { kept, pendingDeleteIds } = useLocalSearchParams<{
    kept: string;
    pendingDeleteIds: string;
  }>();
  const { batchDelete, isDeleting } = useTrash();
  const [deletedCount, setDeletedCount] = useState(0);
  const [remaining, setRemaining] = useState<Asset[] | null>(null);
  const started = useRef(false);

  const keptCount = parseInt(kept ?? '0', 10);

  async function runDelete(assets: Asset[]) {
    const { succeeded, failed } = await batchDelete(assets);
    setDeletedCount((n) => n + succeeded.length);
    setRemaining(failed);
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const ids: string[] = JSON.parse(pendingDeleteIds ?? '[]');
    runDelete(ids.map((id) => new Asset(id)));
  });

  if (isDeleting || remaining === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E94057" />
        <Text style={styles.loadingText}>Deleting photos…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>Session complete</Text>

        <View style={styles.stats}>
          <StatCard value={keptCount} label="Kept" color="#4CAF50" icon="♥" />
          <StatCard value={deletedCount} label="Deleted" color="#E94057" icon="✕" />
          {remaining.length > 0 && (
            <StatCard value={remaining.length} label="Not deleted" color="#FF9800" icon="⚠" />
          )}
        </View>

        {remaining.length > 0 && (
          <View style={styles.failBanner}>
            <Text style={styles.failText}>
              {remaining.length} photo{remaining.length > 1 ? 's were' : ' was'} not deleted. You may
              have cancelled, or access was denied.
            </Text>
            <Pressable
              style={styles.retry}
              onPress={() => runDelete(remaining)}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        )}

        <Pressable style={styles.btn} onPress={() => router.replace('/')}>
          <Text style={styles.btnText}>Start a new session</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function StatCard({
  value,
  label,
  color,
  icon,
}: {
  value: number;
  label: string;
  color: string;
  icon: string;
}) {
  return (
    <View style={[styles.card, { borderColor: color }]}>
      <Text style={[styles.cardIcon, { color }]}>{icon}</Text>
      <Text style={[styles.cardValue, { color }]}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 32,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  stats: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  card: {
    width: 100,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#161616',
    borderWidth: 2,
    alignItems: 'center',
    gap: 4,
  },
  cardIcon: { fontSize: 24 },
  cardValue: { fontSize: 36, fontWeight: '800' },
  cardLabel: { color: '#888', fontSize: 13 },
  failBanner: {
    backgroundColor: '#1a1200',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FF9800',
    maxWidth: 320,
  },
  failText: { color: '#FF9800', fontSize: 13, textAlign: 'center', lineHeight: 18 },
  retry: { alignSelf: 'center', paddingTop: 12, paddingHorizontal: 16 },
  retryText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  btn: {
    backgroundColor: '#E94057',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 36,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
