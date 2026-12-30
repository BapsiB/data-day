import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg from 'react-native-svg';
import Theme, { mountainRamp, softShadow } from '../theme';
import Icon from '../ui/icon';
import { Mountain } from '../dataVizzScreen/landscape/landscape';

const HEIGHT = 332;
const HORIZON = 264;
const TOP = 116; // summit of the highest answer.
const BOTTOM = HORIZON - 24; // summit of the lowest one.
const TRAVEL = BOTTOM - TOP;
const PEAK = HORIZON - TOP;
const FOOT = 24; // part of the mountain which is always below the water.
const KNOB = 44;
const REFLECTION = 0.45;
const RESTING = 0.35; // height of the mountain when there is no answer.

// [x, y] from the left and from the summit, both between 0 and 1.
const RIDGE = [
  [0, 0.94], [0.08, 0.86], [0.17, 0.62], [0.24, 0.56], [0.33, 0.36], [0.41, 0.12], [0.5, 0],
  [0.58, 0.14], [0.66, 0.24], [0.74, 0.48], [0.82, 0.58], [0.91, 0.82], [1, 0.9],
];

/*
* Everything that moves. It is memoized so that the picture is not drawn again each time the value changes during a slide.
*/
const Scenery = React.memo(({ width, colour, isAnswered, down }) => {
  const mountain = (
    <Svg width={width} height={PEAK + FOOT} pointerEvents="none">
      <Mountain id="answer" base={PEAK + FOOT} ramp={mountainRamp(colour)} points={RIDGE.map(([x, y]) => [x * width, 1 + y * (PEAK - 1)])} />
    </Svg>
  );
  const strength = { opacity: isAnswered ? 1 : 0.4 };
  const reflected = down.interpolate({ inputRange: [0, PEAK], outputRange: [PEAK * REFLECTION, 0] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={Theme.dusk} style={StyleSheet.absoluteFill} />

      <View style={styles.water}>
        <Animated.View style={[styles.reflection, strength, { transform: [{ translateY: reflected }, { scaleY: -REFLECTION }] }]}>
          {mountain}
        </Animated.View>
        <LinearGradient colors={['rgba(205, 212, 212, 0.45)', Theme.lake]} locations={[0, 0.8]} style={StyleSheet.absoluteFill} />
      </View>

      <View style={styles.sky}>
        <Animated.View style={[styles.mountain, strength, { transform: [{ translateY: down }] }]}>{mountain}</Animated.View>
      </View>
      <View style={styles.horizon} />

      <Animated.View style={[styles.knob, { left: (width - KNOB) / 2, transform: [{ translateY: down }] }]}>
        <Icon name="upDown" size={22} weight={2} />
      </Animated.View>
    </View>
  );
});

/*
* The answer is the height of a mountain, set by sliding a finger over the picture.
* "ratio" goes from 0 to 1, and is null when there is no answer. onChange and onCommit receive the new one.
* The mountain follows the finger exactly, and settles on the height of the answer once it is released.
*/
const AnswerMountain = ({ width, ratio, step, colour, valueText, low, high, onChange, onCommit, label }) => {
  // How far the summit is below the highest one: "height" is where it should be, "gap" fades out after a touch away from the summit.
  const [{ height, gap, down }] = useState(() => {
    const values = { height: new Animated.Value(PEAK), gap: new Animated.Value(0) };
    return { ...values, down: Animated.add(values.height, values.gap) };
  });
  const current = useRef({ height: PEAK, gap: 0 }).current;
  const start = useRef({ y: 0, pageY: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const isAnswered = ratio !== null;
  const lowered = (1 - (isAnswered ? ratio : RESTING)) * TRAVEL;

  useEffect(() => { // the animations are native: listening is the only way to know where they are.
    const heightListener = height.addListener(({ value }) => { current.height = value; });
    const gapListener = gap.addListener(({ value }) => { current.gap = value; });
    return () => { height.removeListener(heightListener); gap.removeListener(gapListener); };
  }, [height, gap, current]);

  const isFirst = useRef(true);
  useEffect(() => {
    if (isDragging) {
      return;
    }
    if (isFirst.current) { // it comes out of the water.
      isFirst.current = false;
      Animated.spring(height, { toValue: lowered, useNativeDriver: true, bounciness: 2, speed: 6 }).start();
      return;
    }
    Animated.timing(height, { toValue: lowered, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [height, lowered, isDragging]);

  const getRatio = (event) => {
    const y = start.current.y + event.nativeEvent.pageY - start.current.pageY;
    return Math.max(0, Math.min(1, (BOTTOM - y) / TRAVEL));
  };

  const touch = {
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: (e) => {
      start.current = { y: e.nativeEvent.locationY, pageY: e.nativeEvent.pageY };
      const newRatio = getRatio(e);
      const target = (1 - newRatio) * TRAVEL;
      const distance = current.height + current.gap - target;
      height.setValue(target);
      gap.setValue(distance);
      Animated.timing(gap, { toValue: 0, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
      setIsDragging(true);
      onChange(newRatio);
    },
    onResponderMove: (e) => {
      const newRatio = getRatio(e);
      height.setValue((1 - newRatio) * TRAVEL);
      onChange(newRatio);
    },
    onResponderRelease: (e) => {
      setIsDragging(false);
      onCommit(getRatio(e));
    },
    onResponderTerminate: () => setIsDragging(false),
  };

  const adjust = ({ nativeEvent }) => {
    const change = nativeEvent.actionName === 'increment' ? step : -step;
    onChange(Math.max(0, Math.min(1, (ratio ?? 0) + change)), true);
  };

  return (
    <View style={styles.shadow}>
      <View style={[styles.scene, { width }]} accessible={true} accessibilityRole="adjustable" accessibilityLabel={label}
        accessibilityValue={{ text: isAnswered ? String(valueText) : 'no answer' }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={adjust} {...touch}>
        <Scenery width={width} colour={colour} isAnswered={isAnswered} down={down} />

        {/* The position of a touch is relative to what is touched, so nothing in here may catch it. */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={styles.value}>
            {isAnswered
              ? <Text style={styles.valueText} adjustsFontSizeToFit={true} numberOfLines={1}>{valueText}</Text>
              : <Icon name="empty" size={32} colour={Theme.inkFaint} weight={1.5} />}
          </View>
          {!!high && <Text style={[styles.limit, { top: TOP - 8 }]} numberOfLines={1}>{high}</Text>}
          {!!low && <Text style={[styles.limit, { top: HORIZON + 12 }]} numberOfLines={1}>{low}</Text>}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  shadow: {
    borderRadius: Theme.radius,
    ...softShadow,
  },
  scene: {
    height: HEIGHT,
    borderRadius: Theme.radius,
    overflow: 'hidden',
    backgroundColor: Theme.dusk[0],
  },
  sky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HORIZON,
    overflow: 'hidden',
  },
  mountain: {
    position: 'absolute',
    top: TOP,
    left: 0,
  },
  water: {
    position: 'absolute',
    top: HORIZON,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  reflection: {
    position: 'absolute',
    top: 0,
    left: 0,
    transformOrigin: 'top',
  },
  horizon: {
    position: 'absolute',
    top: HORIZON,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Theme.horizon,
  },
  value: {
    position: 'absolute',
    top: 24,
    left: 24,
    right: 24,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    fontFamily: Theme.fontLight,
    fontSize: 46,
    lineHeight: 56,
    color: Theme.ink,
  },
  limit: {
    position: 'absolute',
    left: 20,
    maxWidth: '36%',
    fontFamily: Theme.fontMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Theme.inkSoft,
  },
  knob: {
    position: 'absolute',
    top: TOP - KNOB / 2,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.card,
    ...softShadow,
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
});

export default AnswerMountain;
