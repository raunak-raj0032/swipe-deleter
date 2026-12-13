import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { AlbumMetadata } from 'expo-media-library';
import type { FilterMode, FilterParams } from '../src/types';
import { useMediaLibraryPermission, loadAssets, loadAlbums } from '../src/hooks/useMediaLibrary';
import { RandomNForm } from '../src/components/FilterForm/RandomNForm';
import { AlbumForm } from '../src/components/FilterForm/AlbumForm';
import { DateRangeForm } from '../src/components/FilterForm/DateRangeForm';
import { SizeForm } from '../src/components/FilterForm/SizeForm';
import { MonthYearForm } from '../src/components/FilterForm/MonthYearForm';

const MODES: { key: FilterMode; label: string; icon: string }[] = [
  { key: 'random-n', label: 'Random', icon: '🎲' },
  { key: 'album', label: 'Album', icon: '📁' },
  { key: 'date-range', label: 'Date range', icon: '📅' },
  { key: 'largest-n', label: 'Largest', icon: '📦' },
  { key: 'month-year', label: 'Month', icon: '🗓' },
];

const now = new Date();

function defaultParams(mode: FilterMode): FilterParams {
  return {
    mode,
    randomN: 50,
    largestN: 20,
    dateStart: new Date(now.getFullYear(), now.getMonth() - 1, 1),
    dateEnd: now,
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

export default function HomeScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useMediaLibraryPermission();
  const [mode, setMode] = useState<FilterMode>('random-n');
  const [params, setParams] = useState<FilterParams>(defaultParams('random-n'));
  const [albums, setAlbums] = useState<AlbumMetadata[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (permission?.granted) {
      loadAlbums().then(setAlbums).catch(() => {});
    }
  }, [permission?.granted]);

  function handleModeChange(m: FilterMode) {
    setMode(m);
    setParams(defaultParams(m));
  }

  async function handleStart() {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          'Permission required',
          'SwipeDeleter needs access to your photos. Please grant permission in Settings.'
        );
        return;
      }
      const a = await loadAlbums().catch(() => [] as AlbumMetadata[]);
      setAlbums(a);
    }

    if (params.mode === 'album' && !params.albumId) {
      Alert.alert('Select an album', 'Please select an album before starting.');
      return;
    }

    setLoading(true);
    try {
      const assets = await loadAssets(params);
      if (assets.length === 0) {
        Alert.alert('No photos found', 'No photos match the selected filter. Try different settings.');
        return;
      }
      const ids = assets.map((a) => a.id);
      router.push({ pathname: '/swipe', params: { assetIds: JSON.stringify(ids) } });
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Failed to load photos.');
    } finally {
      setLoading(false);
    }
  }

  const permissionDenied = permission && !permission.granted && !permission.canAskAgain;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>SwipeDeleter</Text>
          <Text style={styles.subtitle}>Review your camera roll, one swipe at a time</Text>
        </View>

        {permissionDenied && (
          <View style={styles.permBanner}>
            <Text style={styles.permText}>
              Photo access denied. Enable it in Settings → Privacy → Photos.
            </Text>
          </View>
        )}

        <Text style={styles.sectionLabel}>HOW TO SELECT PHOTOS</Text>
        <View style={styles.modeRow}>
          {MODES.map((m) => (
            <Pressable
              key={m.key}
              style={[styles.modeChip, mode === m.key && styles.modeChipActive]}
              onPress={() => handleModeChange(m.key)}
            >
              <Text style={styles.modeIcon}>{m.icon}</Text>
              <Text style={[styles.modeLabel, mode === m.key && styles.modeLabelActive]}>
                {m.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.formCard}>
          {mode === 'random-n' && <RandomNForm params={params} onChange={setParams} />}
          {mode === 'album' && <AlbumForm params={params} onChange={setParams} albums={albums} />}
          {mode === 'date-range' && <DateRangeForm params={params} onChange={setParams} />}
          {mode === 'largest-n' && <SizeForm params={params} onChange={setParams} />}
          {mode === 'month-year' && <MonthYearForm params={params} onChange={setParams} />}
        </View>

        <Pressable
          style={[styles.startBtn, loading && styles.startBtnDisabled]}
          onPress={handleStart}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.startBtnText}>Start Culling →</Text>
          )}
        </Pressable>

        <Text style={styles.tip}>
          Swipe right to keep ♥{'\n'}Swipe left to delete ✕
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0F0F0F' },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 32, alignItems: 'center' },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
  },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4, textAlign: 'center' },
  permBanner: {
    backgroundColor: '#2a1010',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E94057',
  },
  permText: { color: '#E94057', fontSize: 13 },
  sectionLabel: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10 },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1e1e1e',
    borderWidth: 1,
    borderColor: '#333',
  },
  modeChipActive: { borderColor: '#E94057', backgroundColor: '#2a1a2a' },
  modeIcon: { fontSize: 16 },
  modeLabel: { color: '#888', fontSize: 13, fontWeight: '500' },
  modeLabelActive: { color: '#E94057' },
  formCard: {
    backgroundColor: '#161616',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#222',
  },
  startBtn: {
    backgroundColor: '#E94057',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  startBtnDisabled: { opacity: 0.6 },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  tip: { textAlign: 'center', color: '#444', fontSize: 13, lineHeight: 20 },
});
