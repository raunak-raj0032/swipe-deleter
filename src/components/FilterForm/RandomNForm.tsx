import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NumberInput } from './NumberInput';
import type { FilterParams } from '../../types';

interface Props {
  params: FilterParams;
  onChange: (p: FilterParams) => void;
}

export function RandomNForm({ params, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Number of photos to review</Text>
      <NumberInput
        value={params.randomN ?? 50}
        max={500}
        onChange={(n) => onChange({ ...params, randomN: n })}
      />
      <Text style={styles.hint}>1 – 500 photos selected randomly from your library</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { color: '#ccc', fontSize: 14, fontWeight: '500' },
  hint: { color: '#666', fontSize: 12, textAlign: 'center' },
});
