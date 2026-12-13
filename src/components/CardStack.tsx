import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import type { Asset } from 'expo-media-library';
import { SwipeCard } from './SwipeCard';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = SCREEN_WIDTH - 40;
const CARD_HEIGHT = CARD_WIDTH * 1.35;

interface Props {
  queue: Asset[];
  onSwipeLeft: (asset: Asset) => void;
  onSwipeRight: (asset: Asset) => void;
}

export function CardStack({ queue, onSwipeLeft, onSwipeRight }: Props) {
  const behindProgress = useSharedValue(0);

  const behindCardStyle = useAnimatedStyle(() => {
    const scale = interpolate(behindProgress.value, [0, 1], [0.94, 1.0], Extrapolation.CLAMP);
    const opacity = interpolate(behindProgress.value, [0, 1], [0.7, 1.0], Extrapolation.CLAMP);
    return { transform: [{ scale }], opacity };
  });

  const thirdCardStyle = useAnimatedStyle(() => {
    const scale = interpolate(behindProgress.value, [0, 1], [0.88, 0.94], Extrapolation.CLAMP);
    return { transform: [{ scale }] };
  });

  const visibleCards = queue.slice(0, 3);

  return (
    <View style={styles.container}>
      {visibleCards[2] && (
        <Animated.View style={[styles.cardWrapper, thirdCardStyle]}>
          <SwipeCard
            key={visibleCards[2].id + '-2'}
            asset={visibleCards[2]}
            onSwipeLeft={() => {}}
            onSwipeRight={() => {}}
            isTop={false}
          />
        </Animated.View>
      )}
      {visibleCards[1] && (
        <Animated.View style={[styles.cardWrapper, behindCardStyle]}>
          <SwipeCard
            key={visibleCards[1].id + '-1'}
            asset={visibleCards[1]}
            onSwipeLeft={() => {}}
            onSwipeRight={() => {}}
            isTop={false}
          />
        </Animated.View>
      )}
      {visibleCards[0] && (
        <View style={styles.cardWrapper}>
          <SwipeCard
            key={visibleCards[0].id}
            asset={visibleCards[0]}
            onSwipeLeft={() => onSwipeLeft(visibleCards[0])}
            onSwipeRight={() => onSwipeRight(visibleCards[0])}
            isTop={true}
            behindProgress={behindProgress}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
