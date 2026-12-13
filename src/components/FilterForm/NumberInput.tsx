import React, { useState } from 'react';
import { TextInput, StyleSheet } from 'react-native';

interface Props {
  value: number;
  max: number;
  onChange: (n: number) => void;
}

export function NumberInput({ value, max, onChange }: Props) {
  // Kept as text so the field can be empty while typing; fixed up on blur.
  const [text, setText] = useState(String(value));

  return (
    <TextInput
      style={styles.input}
      keyboardType="number-pad"
      value={text}
      onChangeText={(v) => {
        setText(v);
        const n = parseInt(v, 10);
        if (n >= 1) onChange(Math.min(max, n));
      }}
      onBlur={() => setText(String(value))}
      maxLength={3}
      selectTextOnFocus
    />
  );
}

const styles = StyleSheet.create({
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
});
