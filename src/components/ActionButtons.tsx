import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';

interface Props {
  onDelete: () => void;
  onKeep: () => void;
  onUndo: () => void;
  canUndo: boolean;
}

export function ActionButtons({ onDelete, onKeep, onUndo, canUndo }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        style={[styles.btn, styles.undo, !canUndo && styles.disabled]}
        onPress={onUndo}
        disabled={!canUndo}
      >
        <Text style={styles.undoText}>↩</Text>
      </Pressable>
      <Pressable style={[styles.btn, styles.delete]} onPress={onDelete}>
        <Text style={styles.deleteText}>✕</Text>
      </Pressable>
      <Pressable style={[styles.btn, styles.keep]} onPress={onKeep}>
        <Text style={styles.keepText}>♥</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 16,
  },
  btn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  undo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2a2a2a',
  },
  delete: {
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#E94057',
  },
  keep: {
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  disabled: {
    opacity: 0.3,
  },
  undoText: {
    fontSize: 20,
    color: '#888',
  },
  deleteText: {
    fontSize: 26,
    color: '#E94057',
    fontWeight: '700',
  },
  keepText: {
    fontSize: 26,
    color: '#4CAF50',
    fontWeight: '700',
  },
});
