import React from 'react';
import Svg, { Defs, G, LinearGradient, Mask, Rect, Stop } from 'react-native-svg';
import { mountainRamp } from '../../theme';
import { Mountain } from './landscape';
import { dayNumber, ridgeOutline, ridges, rollingAverage, withFoothills } from './geometry';
import { getLimits, getPoints, isColourQuestion } from './questionValues';

/*
* The last days of a question as a small mountain, without any text.
* With "fades" the left side melts into the background, to keep a text there readable.
*/
const MiniMountain = ({ question, width, height, days = 21, upToDate, fades }) => {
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
      {fades && (
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#fff" stopOpacity={0} />
            <Stop offset="0.25" stopColor="#fff" stopOpacity={0.12} />
            <Stop offset="0.75" stopColor="#fff" stopOpacity={1} />
          </LinearGradient>
          <Mask id="fading" x="0" y="0" width={width} height={height} maskUnits="userSpaceOnUse">
            <Rect width={width} height={height} fill="url(#fade)" />
          </Mask>
        </Defs>
      )}
      <G mask={fades ? 'url(#fading)' : undefined}>
        {ridges(rollingAverage(points, from, to, 4)).map((range, i) => {
          const inside = visible.filter((p) => p.day >= range[0].day && p.day <= range[range.length - 1].day);
          const slope = width / 12;
          const outline = withFoothills(ridgeOutline(range, getX, getY, height, slope), range, from, to, height, slope);
          const left = outline[0][0];
          const length = outline[outline.length - 1][0] - left;
          const stops = isColourQuestion(question) && inside.length
            ? inside.map((p) => ({ offset: (getX(p.day) - left) / length, colour: p.source }))
            : null;
          return (
            <Mountain key={i} id={'mini' + i} base={height} ramp={mountainRamp(question.getColour())} stops={stops}
              points={outline} />
          );
        })}
      </G>
    </Svg>
  );
};

export default MiniMountain;
