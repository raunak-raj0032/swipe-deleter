import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NumberInput } from './NumberInput';
import type { FilterParams } from '../../types';

interface Props {
  params: FilterParams;
  onChange: (p: FilterParams) => void;
}

export function SizeForm({ params, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Number of largest photos</Text>
      <NumberInput
        value={params.largestN ?? 20}
        max={200}
        onChange={(n) => onChange({ ...params, largestN: n })}
      />
      <Text style={styles.hint}>
        Shows the largest photos first — great for freeing up storage
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { color: '#ccc', fontSize: 14, fontWeight: '500' },
  hint: { color: '#666', fontSize: 12, textAlign: 'center' },
});
