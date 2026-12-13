import React, { useLayoutEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import type { Asset } from 'expo-media-library';
import { SwipeCard } from './SwipeCard';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = SCREEN_WIDTH - 40;
const CARD_HEIGHT = CARD_WIDTH * 1.35;

const SCALES = [1, 0.94, 0.88];
const OPACITIES = [1, 0.7, 0.7];

interface Props {
  queue: Asset[];
  onSwipeLeft: (asset: Asset) => void;
  onSwipeRight: (asset: Asset) => void;
}

export function CardStack({ queue, onSwipeLeft, onSwipeRight }: Props) {
  const behindProgress = useSharedValue(0);
  const topId = queue[0]?.id;

  useLayoutEffect(() => {
    behindProgress.set(0);
  }, [topId, behindProgress]);

  // Keyed by asset ID so a card keeps its loaded photo as it moves up the stack.
  // Reversed so the top card is drawn last.
  const cards = queue.slice(0, 3).map((asset, depth) => (
    <StackSlot key={asset.id} depth={depth} progress={behindProgress}>
      <SwipeCard
        asset={asset}
        onSwipeLeft={() => onSwipeLeft(asset)}
        onSwipeRight={() => onSwipeRight(asset)}
        isTop={depth === 0}
        behindProgress={behindProgress}
      />
    </StackSlot>
  ));

  return <View style={styles.container}>{cards.reverse()}</View>;
}

function StackSlot({
  depth,
  progress,
  children,
}: {
  depth: number;
  progress: SharedValue<number>;
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const next = Math.max(depth - 1, 0);
    return {
      opacity: interpolate(
        progress.value,
        [0, 1],
        [OPACITIES[depth], OPACITIES[next]],
        Extrapolation.CLAMP
      ),
      transform: [
        {
          scale: interpolate(
            progress.value,
            [0, 1],
            [SCALES[depth], SCALES[next]],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  }, [depth]);

  return <Animated.View style={[styles.cardWrapper, style]}>{children}</Animated.View>;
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
