import React, { useEffect, useState } from 'react';
import { StyleSheet, Image, Dimensions, Text, View, ActivityIndicator } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import type { Asset, AssetInfo } from 'expo-media-library';
import { SwipeOverlay } from './SwipeOverlay';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.38;
const VELOCITY_THRESHOLD = 800;
const EXIT_DURATION = 200;

interface Props {
  asset: Asset;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  isTop: boolean;
  behindProgress?: SharedValue<number>;
}

export function SwipeCard({ asset, onSwipeLeft, onSwipeRight, isTop, behindProgress }: Props) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [info, setInfo] = useState<AssetInfo | null>(null);

  useEffect(() => {
    asset.getInfo().then(setInfo).catch(() => {});
  }, [asset]);

  // Reports the decision once the card has left the screen, because that unmounts it.
  function flyOut(direction: 1 | -1, onDone: () => void) {
    'worklet';
    if (behindProgress) {
      behindProgress.set(withTiming(1, { duration: EXIT_DURATION }));
    }
    translateX.set(withTiming(
      direction * SCREEN_WIDTH * 1.5,
      { duration: EXIT_DURATION },
      (finished) => {
        if (finished) runOnJS(onDone)();
      }
    ));
  }

  const pan = Gesture.Pan()
    .enabled(isTop)
    .onUpdate((e) => {
      translateX.set(e.translationX);
      translateY.set(e.translationY * 0.3);
      if (behindProgress) {
        behindProgress.set(Math.min(Math.abs(e.translationX) / SWIPE_THRESHOLD, 1));
      }
    })
    .onEnd((e) => {
      const shouldLeft =
        e.translationX < -SWIPE_THRESHOLD || e.velocityX < -VELOCITY_THRESHOLD;
      const shouldRight =
        e.translationX > SWIPE_THRESHOLD || e.velocityX > VELOCITY_THRESHOLD;

      if (shouldLeft) {
        flyOut(-1, onSwipeLeft);
      } else if (shouldRight) {
        flyOut(1, onSwipeRight);
      } else {
        translateX.set(withSpring(0, { damping: 20, stiffness: 300 }));
        translateY.set(withSpring(0, { damping: 20, stiffness: 300 }));
        if (behindProgress) {
          behindProgress.set(withSpring(0));
        }
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const date = info?.creationTime
    ? new Date(info.creationTime).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, cardStyle]}>
        <SwipeOverlay translateX={translateX} />
        {info?.uri ? (
          <Image source={{ uri: info.uri }} style={styles.photo} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <ActivityIndicator color="#E94057" />
          </View>
        )}
        <View style={styles.meta}>
          <Text style={styles.filename} numberOfLines={1}>
            {info?.filename ?? '…'}
          </Text>
          <Text style={styles.date}>{date}</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const CARD_WIDTH = SCREEN_WIDTH - 40;
const CARD_HEIGHT = CARD_WIDTH * 1.35;

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  photo: {
    flex: 1,
    width: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a1a',
  },
  meta: {
    padding: 12,
    backgroundColor: '#111',
  },
  filename: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
  },
  date: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
});
