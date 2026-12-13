import React, { useState } from 'react';
import { View, Text, Pressable, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { FilterParams } from '../../types';

interface Props {
  params: FilterParams;
  onChange: (p: FilterParams) => void;
}

export function DateRangeForm({ params, onChange }: Props) {
  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);

  const start = params.dateStart ?? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = params.dateEnd ?? new Date();

  const fmt = (d: Date) =>
    d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Date range</Text>
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>From</Text>
          <Pressable style={styles.dateBtn} onPress={() => setShowStart(true)}>
            <Text style={styles.dateText}>{fmt(start)}</Text>
          </Pressable>
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>To</Text>
          <Pressable style={styles.dateBtn} onPress={() => setShowEnd(true)}>
            <Text style={styles.dateText}>{fmt(end)}</Text>
          </Pressable>
        </View>
      </View>
      {(showStart || Platform.OS === 'ios') && (
        <DateTimePicker
          value={start}
          mode="date"
          display={Platform.OS === 'ios' ? 'compact' : 'default'}
          maximumDate={end}
          onChange={(_, d) => {
            setShowStart(false);
            if (d) onChange({ ...params, dateStart: d });
          }}
        />
      )}
      {(showEnd || Platform.OS === 'ios') && (
        <DateTimePicker
          value={end}
          mode="date"
          display={Platform.OS === 'ios' ? 'compact' : 'default'}
          minimumDate={start}
          maximumDate={new Date()}
          onChange={(_, d) => {
            setShowEnd(false);
            if (d) onChange({ ...params, dateEnd: d });
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { color: '#ccc', fontSize: 14, fontWeight: '500' },
  row: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, gap: 4 },
  fieldLabel: { color: '#666', fontSize: 12 },
  dateBtn: {
    backgroundColor: '#1e1e1e',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  dateText: { color: '#fff', fontSize: 13 },
});
