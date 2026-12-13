import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import type { FilterParams } from '../../types';

interface Props {
  params: FilterParams;
  onChange: (p: FilterParams) => void;
}

export function RandomNForm({ params, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Number of photos to review</Text>
      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        value={String(params.randomN ?? 50)}
        onChangeText={(v) => {
          const n = Math.max(1, Math.min(500, parseInt(v, 10) || 1));
          onChange({ ...params, randomN: n });
        }}
        maxLength={3}
        selectTextOnFocus
      />
      <Text style={styles.hint}>1 – 500 photos selected randomly from your library</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { color: '#ccc', fontSize: 14, fontWeight: '500' },
  input: {
    backgroundColor: '#1e1e1e',
    color: '#fff',
    borderRadius: 10,
    padding: 12,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  hint: { color: '#666', fontSize: 12, textAlign: 'center' },
});
