import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import Theme from '../../theme';
import { closePath, curvePath } from './geometry';

const REFLECTION_SCALE = 0.45;
const TAP_DISTANCE = 8;

export const VerticalGradient = ({ id, colours, opacities = [1, 1] }) => (
  <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <Stop offset="0" stopColor={colours[0]} stopOpacity={opacities[0]} />
    <Stop offset="1" stopColor={colours[1]} stopOpacity={opacities[1]} />
  </LinearGradient>
);

/*
* A mountain following the [x, y] points down to the base, with a thin lit ridge.
* "stops" ([{offset, colour}]) replaces the vertical gradient by one going from left to right.
*/
export const Mountain = ({ id, points, base, ramp, stops, opacity = 1 }) => {
  const ridge = curvePath(points);
  if (!ridge) {
    return null;
  }
  return (
    <G opacity={opacity}>
      <Defs>
        {stops
          ? <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
              {stops.map((s, i) => <Stop key={i} offset={String(s.offset)} stopColor={s.colour} />)}
            </LinearGradient>
          : <VerticalGradient id={id} colours={ramp} />}
      </Defs>
      <Path d={closePath(ridge, points, base)} fill={`url(#${id})`} />
      <Path d={ridge} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1} />
    </G>
  );
};

export const Label = ({ bold, size = 11, colour = Theme.inkSoft, children, ...props }) => (
  <SvgText fontFamily={bold ? Theme.fontBold : Theme.font} fontWeight={bold ? '600' : '400'} fontSize={size} fill={colour} {...props}>
    {children}
  </SvgText>
);

export const GoldDot = ({ x, y, r = 2.6, colour = Theme.gold }) => (
  <Circle cx={x} cy={y} r={r} fill={colour} stroke={Theme.goldEdge} strokeWidth={0.8} />
);

/* Small label floating over the landscape. It is kept inside of the picture. */
export const Pill = ({ x, y, text, colour, width: sceneWidth }) => {
  const swatch = colour ? 16 : 0;
  const width = Math.min(sceneWidth - 16, text.length * 6.6 + 24 + swatch);
  const left = Math.max(8, Math.min(sceneWidth - width - 8, x - width / 2));
  const top = Math.max(46, y - 24);
  return (
    <G>
      <Rect x={left} y={top} width={width} height={22} rx={11} fill="#fff" fillOpacity={0.92} />
      {colour && <Circle cx={left + 15} cy={top + 11} r={5.5} fill={colour} />}
      <Label bold x={colour ? left + 27 : left + width / 2} y={top + 15} textAnchor={colour ? 'start' : 'middle'}>{text}</Label>
    </G>
  );
};

/*
* The sky, the lake and the horizon in between. "children" stand on the horizon and are mirrored in the water.
* "behind" and "front" are drawn once, without a reflection.
* onPick receives the {x, y} position of a tap, or of a finger sliding sideways.
*/
const Landscape = ({ width, height, horizon, title, subtitle, behind, front, children, onPick, accessibilityLabel }) => {
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [appear]);

  const waves = Array.from({ length: 9 }, (_, i) => i);
  const touch = useRef(null);

  // A vertical move belongs to the scroll view of the page: only taps and sideways moves pick something.
  const startTouch = ({ nativeEvent }) => {
    touch.current = { pageX: nativeEvent.pageX, pageY: nativeEvent.pageY, x: nativeEvent.locationX, y: nativeEvent.locationY, sliding: false };
  };
  const moveTouch = ({ nativeEvent }) => {
    const start = touch.current;
    if (!start) {
      return;
    }
    const dx = nativeEvent.pageX - start.pageX;
    const dy = nativeEvent.pageY - start.pageY;
    if (!start.sliding && Math.abs(dx) > TAP_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      start.sliding = true;
    }
    start.moved = start.moved || Math.abs(dx) > TAP_DISTANCE || Math.abs(dy) > TAP_DISTANCE;
    if (start.sliding) {
      onPick({ x: start.x + dx, y: start.y + dy });
    }
  };
  const endTouch = () => {
    const start = touch.current;
    touch.current = null;
    if (start && !start.moved) {
      onPick({ x: start.x, y: start.y });
    }
  };

  return (
    <View style={[styles.scene, { width, height }]} accessible={!onPick} accessibilityLabel={accessibilityLabel}>
      <Animated.View style={{ opacity: appear }}>
        <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} pointerEvents="none">
          <Defs>
            <VerticalGradient id="sky" colours={[Theme.sky, Theme.skyLow]} />
            <LinearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#dcc5c0" stopOpacity={0.35} />
              <Stop offset="0.75" stopColor={Theme.lake} stopOpacity={1} />
              <Stop offset="1" stopColor={Theme.lake} stopOpacity={1} />
            </LinearGradient>
            <ClipPath id="water">
              <Rect x={0} y={horizon} width={width} height={height - horizon} />
            </ClipPath>
          </Defs>
          <Rect width={width} height={height} fill="url(#sky)" />
          <G clipPath="url(#water)">
            <G transform={`translate(0, ${horizon * (1 + REFLECTION_SCALE)}) scale(1, ${-REFLECTION_SCALE})`} opacity={0.6}>
              {children}
            </G>
          </G>
          <Rect y={horizon} width={width} height={height - horizon} fill="url(#lake)" />
          {waves.map((i) => (
            <Path key={i} d={`M0,${horizon + 5 + i * 4.5}H${width}`} stroke="#fff" strokeOpacity={0.3 - 0.03 * i} strokeWidth={0.8} />
          ))}
          {behind}
          {children}
          <Path d={`M0,${horizon}H${width}`} stroke={Theme.horizon} strokeWidth={1} />
          {title && <Label bold size={14} colour={Theme.ink} x={20} y={31}>{title}</Label>}
          {subtitle && <Label x={width - 20} y={31} textAnchor="end">{subtitle}</Label>}
          {front}
        </Svg>
      </Animated.View>
      {onPick && (
        <View
          style={StyleSheet.absoluteFill}
          accessible={true}
          accessibilityLabel={accessibilityLabel}
          onStartShouldSetResponder={() => true}
          onResponderGrant={startTouch}
          onResponderMove={moveTouch}
          onResponderRelease={endTouch}
          onResponderTerminationRequest={() => !touch.current?.sliding}
          onResponderTerminate={() => { touch.current = null; }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  scene: {
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: Theme.sky,
  },
});

export default Landscape;
