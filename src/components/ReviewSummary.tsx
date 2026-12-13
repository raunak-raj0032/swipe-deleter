import React from 'react';
import { View, Text, Pressable, Platform, StyleSheet } from 'react-native';

interface Props {
  keptCount: number;
  deleteCount: number;
  remainingCount: number;
  onConfirm: () => void;
  onBack: () => void;
}

export function ReviewSummary({ keptCount, deleteCount, remainingCount, onConfirm, onBack }: Props) {
  const photos = `${deleteCount} photo${deleteCount === 1 ? '' : 's'}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{deleteCount > 0 ? `Delete ${photos}?` : 'Nothing to delete'}</Text>
      <Text style={styles.body}>
        {keptCount} kept{remainingCount > 0 ? `, ${remainingCount} not reviewed` : ''}
      </Text>
      {deleteCount > 0 && (
        <Text style={styles.warning}>
          {Platform.OS === 'ios'
            ? 'They will move to Recently Deleted in Photos.'
            : 'They will be permanently deleted. This cannot be undone.'}
        </Text>
      )}
      <Pressable style={styles.confirm} onPress={onConfirm} accessibilityRole="button">
        <Text style={styles.confirmText}>{deleteCount > 0 ? `Delete ${photos}` : 'Finish'}</Text>
      </Pressable>
      <Pressable style={styles.back} onPress={onBack} accessibilityRole="button">
        <Text style={styles.backText}>{remainingCount > 0 ? 'Keep reviewing' : 'Undo last swipe'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  body: { color: '#888', fontSize: 15 },
  warning: { color: '#FF9800', fontSize: 14, textAlign: 'center' },
  confirm: {
    backgroundColor: '#E94057',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 36,
    marginTop: 16,
  },
  confirmText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  back: { paddingVertical: 12, paddingHorizontal: 24 },
  backText: { color: '#aaa', fontSize: 16, fontWeight: '600' },
});
