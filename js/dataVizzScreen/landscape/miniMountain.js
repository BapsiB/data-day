import React from 'react';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { mountainRamp } from '../../theme';
import { Mountain } from './landscape';
import { dayNumber, ridgeOutline, ridges, rollingAverage } from './geometry';
import { getLimits, getPoints, isColourQuestion } from './questionValues';

/*
* The last days of a question as a small mountain, without any text.
* "fadeColour" is the colour behind it: the left side melts into it, to keep a text there readable.
*/
const MiniMountain = ({ question, width, height, days = 21, upToDate, fadeColour }) => {
  const to = dayNumber(upToDate || new Date());
  const from = to - days + 1;
  const points = getPoints(question, question.getArrayValues({ normalizeValue: false }));
  const visible = points.filter((p) => p.day >= from && p.day <= to);
  if (visible.length < 2) {
    return null;
  }

  const { min, max } = getLimits(question, points);
  const getX = (day) => (day - from) * width / (to - from);
  const getY = (value) => height - 2 - (height - 6) * (0.08 + 0.92 * (value - min) / (max - min));

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} pointerEvents="none">
      {ridges(rollingAverage(points, from, to, 4)).map((range, i) => {
        const inside = visible.filter((p) => p.day >= range[0].day && p.day <= range[range.length - 1].day);
        const length = range[range.length - 1].day - range[0].day || 1;
        const stops = isColourQuestion(question) && inside.length
          ? inside.map((p) => ({ offset: (p.day - range[0].day) / length, colour: p.source }))
          : null;
        return (
          <Mountain key={i} id={'mini' + i} base={height} ramp={mountainRamp(question.getColour())} stops={stops}
            points={ridgeOutline(range, getX, getY, height, width / 12)} />
        );
      })}
      {fadeColour && (
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={fadeColour} stopOpacity={1} />
            <Stop offset="0.25" stopColor={fadeColour} stopOpacity={0.85} />
            <Stop offset="0.7" stopColor={fadeColour} stopOpacity={0} />
          </LinearGradient>
        </Defs>
      )}
      {fadeColour && <Rect width={width} height={height} fill="url(#fade)" />}
    </Svg>
  );
};

export default MiniMountain;
