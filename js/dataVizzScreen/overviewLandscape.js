import React, { useState } from 'react';
import { G, Path } from 'react-native-svg';
import { mountainRamp } from '../theme';
import Landscape, { GoldDot, Label, Mountain, Pill } from './landscape/landscape';
import { formatDay, ridgeOutline, ridges, rollingAverage } from './landscape/geometry';
import { getPoints, isYesNoQuestion, shorten } from './landscape/questionValues';

const HEIGHT = 340;
const HORIZON = 262;
const TOP = 88;
const DAYS = 90;
const MIN_DAYS = 14;
const DOT_HEIGHT = 24; // gap between a summit and its dot.

/*
* All the questions in one landscape, a mountain for each. The first question is the furthest and the tallest one.
* Each mountain is stretched between its own lowest and highest point: their shapes can be compared, not their heights.
*/
const OverviewLandscape = ({ questions, width }) => {
  const [selectedId, setSelectedId] = useState(null);

  const series = questions
    .map((question) => ({ question, points: getPoints(question, question.getArrayValues({ normalizeValue: false })) }))
    .filter((s) => s.points.length > 1);

  if (!series.length) {
    return (
      <Landscape width={width} height={HEIGHT} horizon={HORIZON} title="all questions"
        front={<Label size={13} x={width / 2} y={HORIZON - 90} textAnchor="middle">your mountains will grow with your answers</Label>} />
    );
  }

  const to = Math.max(...series.map((s) => s.points[s.points.length - 1].day));
  const firstDay = Math.min(...series.map((s) => s.points[0].day));
  const from = Math.min(to - MIN_DAYS + 1, Math.max(firstDay, to - DAYS + 1));
  const getX = (day) => (day - from) * width / (to - from);

  const mountains = series.map(({ question, points }, i) => {
    // yes or no only gives a readable ridge over a longer time.
    const average = rollingAverage(points, from, to, isYesNoQuestion(question) ? 14 : 7);
    const values = average.map((p) => p.value).filter((v) => v !== null);
    const low = Math.min(...values);
    const high = Math.max(...values);
    const size = (HORIZON - TOP) * (series.length > 1 ? 1 - 0.55 * i / (series.length - 1) : 1);
    const getY = (value) => HORIZON - size * (high > low ? 0.12 + 0.88 * (value - low) / (high - low) : 0.5);
    const ranges = ridges(average).map((range) => ridgeOutline(range, getX, getY, HORIZON));
    // the dot stays away from the sides of the picture.
    const inside = ranges.flat().filter(([x]) => x > 12 && x < width - 12);
    const summit = inside.length ? inside.reduce((best, p) => p[1] < best[1] ? p : best) : null;
    return { question, ranges, summit, ramp: mountainRamp(question.getColour()) };
  });

  const selected = mountains.find((m) => m.question.id === selectedId);

  function getRidgeY(mountain, x) {
    for (const range of mountain.ranges) {
      for (let i = 1; i < range.length; i++) {
        const [x0, y0] = range[i - 1];
        const [x1, y1] = range[i];
        if (x >= x0 && x <= x1) {
          return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
        }
      }
    }
    return Infinity;
  }

  /* Selects the mountain under the finger, starting with the closest one. */
  function pick({ x, y }) {
    const touched = [...mountains].reverse().find((m) => y >= getRidgeY(m, x) && y <= HORIZON);
    setSelectedId(touched ? touched.question.id : null);
  }

  return (
    <Landscape
      width={width} height={HEIGHT} horizon={HORIZON}
      title="all questions"
      subtitle={selected ? null : 'tap a mountain'}
      onPick={pick}
      accessibilityLabel={`${mountains.length} questions from ${formatDay(from, true)} to ${formatDay(to, true)}: ${mountains.map((m) => m.question.text).join(', ')}`}
      front={
        <G>
          <Label x={20} y={HORIZON + 30}>{formatDay(from)}</Label>
          <Label x={width - 20} y={HORIZON + 30} textAnchor="end">{formatDay(to)}</Label>
          <Label x={width / 2} y={HORIZON + 58} size={10.5} textAnchor="middle">each mountain has its own scale · dots: highest point</Label>
          {selected && selected.summit && (
            <Pill x={selected.summit[0]} y={selected.summit[1] - DOT_HEIGHT - 6} width={width}
              colour={selected.question.getColour()} text={shorten(selected.question.text, 38)} />
          )}
        </G>
      }
    >
      {mountains.map((m) => m.ranges.map((range, i) => (
        <Mountain key={m.question.id + '-' + i} id={`m${m.question.id}-${i}`} points={range} base={HORIZON} ramp={m.ramp}
          opacity={selected && selected !== m ? 0.25 : 1} />
      )))}
      {mountains.filter((m) => m.summit && (!selected || selected === m)).map((m) => (
        <G key={m.question.id}>
          <Path d={`M${m.summit[0]},${m.summit[1] - DOT_HEIGHT}V${m.summit[1]}`} stroke="#8d7f88" strokeOpacity={0.5} strokeWidth={0.7} />
          <GoldDot x={m.summit[0]} y={m.summit[1] - DOT_HEIGHT} />
        </G>
      ))}
    </Landscape>
  );
};

export default OverviewLandscape;
