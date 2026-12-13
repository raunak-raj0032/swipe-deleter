import React from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

const SCREEN_WIDTH = Dimensions.get('window').width;

interface Props {
  translateX: SharedValue<number>;
}

export function SwipeOverlay({ translateX }: Props) {
  const keepStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, SCREEN_WIDTH * 0.25],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  const deleteStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SCREEN_WIDTH * 0.25, 0],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  return (
    <>
      <Animated.View style={[styles.badge, styles.keep, keepStyle]}>
        <Animated.Text style={styles.keepText}>KEEP</Animated.Text>
      </Animated.View>
      <Animated.View style={[styles.badge, styles.delete, deleteStyle]}>
        <Animated.Text style={styles.deleteText}>DELETE</Animated.Text>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 32,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 3,
    zIndex: 10,
  },
  keep: {
    left: 20,
    borderColor: '#4CAF50',
    transform: [{ rotate: '-20deg' }],
  },
  delete: {
    right: 20,
    borderColor: '#E94057',
    transform: [{ rotate: '20deg' }],
  },
  keepText: {
    color: '#4CAF50',
    fontWeight: '800',
    fontSize: 22,
    letterSpacing: 2,
  },
  deleteText: {
    color: '#E94057',
    fontWeight: '800',
    fontSize: 22,
    letterSpacing: 2,
  },
});
