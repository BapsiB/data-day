import React from 'react';
import Svg, { Circle } from 'react-native-svg';
import Theme from '../theme';

/* A circle which closes as "ratio" goes from 0 to 1. */
const ProgressRing = ({ size, ratio, weight = 2, colour = Theme.gold, track = Theme.line, fill = 'none' }) => {
  const radius = (size - weight) / 2;
  const length = 2 * Math.PI * radius;
  const done = Math.max(0, Math.min(1, ratio || 0)) * length;
  return (
    <Svg width={size} height={size} pointerEvents="none">
      <Circle cx={size / 2} cy={size / 2} r={radius} fill={fill} stroke={track} strokeWidth={weight} />
      {done > 0 && <Circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={colour} strokeWidth={weight}
        strokeDasharray={`${done} ${length}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />}
    </Svg>
  );
};

export default ProgressRing;
