import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import type { AlbumMetadata } from 'expo-media-library';
import type { FilterParams } from '../../types';

interface Props {
  params: FilterParams;
  onChange: (p: FilterParams) => void;
  albums: AlbumMetadata[];
}

export function AlbumForm({ params, onChange, albums }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select an album</Text>
      {albums.length === 0 ? (
        <Text style={styles.empty}>No albums found</Text>
      ) : (
        <ScrollView style={styles.list} nestedScrollEnabled>
          {albums.map((album) => {
            const selected = params.albumId === album.id;
            return (
              <Pressable
                key={album.id}
                style={[styles.row, selected && styles.rowSelected]}
                onPress={() => onChange({ ...params, albumId: album.id, albumTitle: album.title })}
              >
                <Text style={[styles.albumName, selected && styles.albumNameSelected]}>
                  {album.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { color: '#ccc', fontSize: 14, fontWeight: '500' },
  empty: { color: '#666', fontSize: 14, textAlign: 'center' },
  list: { maxHeight: 200 },
  row: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#1e1e1e',
    marginBottom: 4,
  },
  rowSelected: { backgroundColor: '#2a1a2a', borderWidth: 1, borderColor: '#E94057' },
  albumName: { color: '#ccc', fontSize: 14 },
  albumNameSelected: { color: '#fff', fontWeight: '600' },
});
