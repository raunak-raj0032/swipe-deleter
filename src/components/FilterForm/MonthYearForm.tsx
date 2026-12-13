import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import type { FilterParams } from '../../types';

interface Props {
  params: FilterParams;
  onChange: (p: FilterParams) => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December',
];

const NOW = new Date();
const CURRENT_YEAR = NOW.getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 2009 }, (_, i) => CURRENT_YEAR - i);

export function MonthYearForm({ params, onChange }: Props) {
  const selectedMonth = params.month ?? NOW.getMonth() + 1;
  const selectedYear = params.year ?? CURRENT_YEAR;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Month &amp; Year</Text>
      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.colLabel}>Month</Text>
          <ScrollView style={styles.list} nestedScrollEnabled>
            {MONTHS.map((name, idx) => {
              const m = idx + 1;
              const sel = selectedMonth === m;
              return (
                <Pressable
                  key={m}
                  style={[styles.item, sel && styles.itemSelected]}
                  onPress={() => onChange({ ...params, month: m })}
                >
                  <Text style={[styles.itemText, sel && styles.itemTextSelected]}>
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        <View style={styles.col}>
          <Text style={styles.colLabel}>Year</Text>
          <ScrollView style={styles.list} nestedScrollEnabled>
            {YEARS.map((y) => {
              const sel = selectedYear === y;
              return (
                <Pressable
                  key={y}
                  style={[styles.item, sel && styles.itemSelected]}
                  onPress={() => onChange({ ...params, year: y })}
                >
                  <Text style={[styles.itemText, sel && styles.itemTextSelected]}>
                    {y}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { color: '#ccc', fontSize: 14, fontWeight: '500' },
  row: { flexDirection: 'row', gap: 12 },
  col: { flex: 1, gap: 4 },
  colLabel: { color: '#666', fontSize: 12 },
  list: { maxHeight: 160 },
  item: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#1e1e1e',
    marginBottom: 3,
  },
  itemSelected: { backgroundColor: '#2a1a2a', borderWidth: 1, borderColor: '#E94057' },
  itemText: { color: '#aaa', fontSize: 13 },
  itemTextSelected: { color: '#fff', fontWeight: '600' },
});
