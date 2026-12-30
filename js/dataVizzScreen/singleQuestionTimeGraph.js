import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Path, Rect, G, Defs } from 'react-native-svg';
import DataManager from '../dataManager.tsx';
import Theme, { mixColours, mountainRamp } from '../theme';
import { IconButton, Segments } from '../ui/buttons';
import CompareQuestions from './compareQuestions';
import Landscape, { GoldDot, Label, Mountain, Pill, VerticalGradient } from './landscape/landscape';
import { axisTicks, curvePath, dotsPath, formatDay, hairlinesPath, ridgeOutline, ridges, rollingAverage } from './landscape/geometry';
import {
  getAnswerLabel, getLimits, getPoints, isColourQuestion, isIntensityQuestion, isYesNoQuestion, shorten,
} from './landscape/questionValues';

const HEIGHT = 292;
const HORIZON = 232;
const TOP = 56;
const AVERAGE_DAYS = 7;
const MIN_DAYS = 7; // a shorter history would give a very stretched mountain.

const PERIODS = [
  { label: '1M', name: 'month', days: 30 },
  { label: '3M', name: '3 months', days: 90 },
  { label: '1Y', name: 'year', days: 365 },
  { label: '∞', name: 'all', days: null },
];

/*
* The answers of a question over time. The mountain is the average of the last 7 days, each dot is an answer.
*/
const SingleQuestionTimeGraph = ({ data, question, width }) => {
  const [period, setPeriod] = useState(1);
  const [pagesBack, setPagesBack] = useState(0);
  const [selected, setSelected] = useState(null);
  const [comparedId, setComparedId] = useState(null);

  const isColour = isColourQuestion(question);
  const points = useMemo(() => getPoints(question, data), [question, data]);
  const compared = comparedId === null ? null : DataManager.getQuestionWithId(comparedId);
  const comparedPoints = useMemo(
    () => compared ? getPoints(compared, compared.getArrayValues({ normalizeValue: false })) : [],
    [compared],
  );

  if (!points.length) {
    return (
      <Landscape width={width} height={HEIGHT} horizon={HORIZON} accessibilityLabel="no answers yet" />
    );
  }

  const firstDay = points[0].day;
  const lastDay = points[points.length - 1].day;
  const days = PERIODS[period].days;
  const to = days ? lastDay - pagesBack * days : lastDay;
  const from = Math.min(to - MIN_DAYS + 1, days ? Math.max(firstDay, to - days + 1) : firstDay);
  const canGoBack = days !== null && from > firstDay;

  const { min, max } = getLimits(question, points);
  const ticks = getTicks(question, { min, max });
  const left = getAxisWidth(ticks);
  // Each question keeps its own scale: the compared one gets its axis on the right.
  const comparedLimits = comparedPoints.length ? getLimits(compared, comparedPoints) : null;
  const comparedTicks = comparedLimits ? getTicks(compared, comparedLimits) : [];
  const right = width - (comparedTicks.length ? getAxisWidth(comparedTicks) : 16);
  const getX = (day) => left + (day - from) * (right - left) / (to - from);
  const getY = (value, limits = { min, max }) => HORIZON - (value - limits.min) / (limits.max - limits.min) * (HORIZON - TOP);

  const visible = points.filter((p) => p.day >= from && p.day <= to);
  const ranges = ridges(rollingAverage(points, from, to, AVERAGE_DAYS));
  const positions = visible.map((p) => [getX(p.day), getY(p.value)]);
  const dotRadius = Math.max(1, Math.min(2.6, (right - left) / (to - from + 1) * 0.42));
  // The last answer is selected at first: it shows that the days can be.
  const selectedPoint = visible.find((p) => p.day === selected) || visible[visible.length - 1];
  const ramp = mountainRamp(question.getColour());
  const getAxisColour = (colours) => compared ? mixColours(colours[1], Theme.ink, 0.45) : Theme.inkSoft;

  function getCaption() {
    if (isColour) {
      return 'height: how light the colour is';
    }
    return (isYesNoQuestion(question) ? 'mountain: share of yes over 7 days' : 'mountain: 7-day average') + ' · dots: answers';
  }

  function getTicks(ofQuestion, limits) {
    if (isColourQuestion(ofQuestion)) {
      return [{ value: 0, label: 'dark' }, { value: 1, label: 'light' }];
    }
    if (isYesNoQuestion(ofQuestion)) {
      return [{ value: 0, label: 'no' }, { value: 1, label: 'yes' }];
    }
    const values = isIntensityQuestion(ofQuestion) ? [limits.min, (limits.min + limits.max) / 2, limits.max] : axisTicks(limits.min, limits.max);
    return values.map((value) => ({ value, label: shorten(getAnswerLabel(ofQuestion, value), 9) }));
  }

  /* Colours of the days along a mountain, always taken from real answers. */
  function getColourStops(range) {
    const start = range[0].day;
    const length = range[range.length - 1].day - start || 1;
    const stops = [];
    let index = 0;
    for (const { day } of range) {
      while (index < points.length - 1 && points[index + 1].day <= day) {
        index++;
      }
      stops.push({ offset: (day - start) / length, colour: points[index].source });
    }
    return stops;
  }

  function pick({ x }) {
    if (!visible.length) {
      return;
    }
    const day = from + (x - left) * (to - from) / (right - left);
    const closest = visible.reduce((best, p) => Math.abs(p.day - day) < Math.abs(best.day - day) ? p : best);
    setSelected(closest.day);
  }

  function changePeriod(index) {
    setPeriod(index);
    setPagesBack(0);
    setSelected(null);
  }

  function turnPage(step) {
    setPagesBack(pagesBack + step);
    setSelected(null);
  }

  function getComparedRidges() {
    if (!comparedLimits) {
      return [];
    }
    return ridges(rollingAverage(comparedPoints, from, to, AVERAGE_DAYS))
      .map((range) => ridgeOutline(range, getX, (value) => getY(value, comparedLimits), HORIZON));
  }

  const comparedRidges = getComparedRidges();
  const comparedRamp = compared ? mountainRamp(compared.getColour()) : null;
  const dateY = HORIZON + 28;
  const dateDays = [from, Math.round((from + to) / 2), to];
  const anchors = ['start', 'middle', 'end'];
  const withYear = to - from > 300;

  return (
    <View>
      <View style={styles.periods}>
        <IconButton name="left" label="earlier" disabled={!canGoBack} onPress={() => turnPage(1)} />
        <Segments options={PERIODS} selected={period} onChange={changePeriod} style={styles.segments} />
        <IconButton name="right" label="later" disabled={pagesBack === 0} onPress={() => turnPage(-1)} />
      </View>
      <Landscape
        width={width} height={HEIGHT} horizon={HORIZON}
        onPick={pick}
        accessibilityLabel={`${question.text} from ${formatDay(from, true)} to ${formatDay(to, true)}, ${visible.length} ${visible.length === 1 ? 'answer' : 'answers'}. ${getCaption()}`}
        behind={ticks.map((t) => (
          <G key={t.value}>
            <Path d={`M${left - 4},${getY(t.value)}H${right + 4}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={0.8} />
            <Label x={left - 9} y={getY(t.value) + (t.value === min ? -3 : 4)} textAnchor="end" colour={getAxisColour(ramp)}>{t.label}</Label>
          </G>
        )).concat(comparedTicks.map((t) => (
          <Label key={'compared' + t.value} x={right + 9} colour={getAxisColour(comparedRamp)}
            y={getY(t.value, comparedLimits) + (t.value === comparedLimits.min ? -3 : 4)}>{t.label}</Label>
        )))}
        front={
          <G>
            {comparedRidges.map((range, i) => (
              <Path key={i} d={curvePath(range)} fill="none" stroke={comparedRamp[1]} strokeWidth={2} />
            ))}
            {dateDays.map((day, i) => (
              <Label key={i} x={getX(day)} y={dateY} textAnchor={anchors[i]}>{formatDay(day, withYear)}</Label>
            ))}
            {selectedPoint && (
              <Pill
                x={getX(selectedPoint.day)} y={getY(selectedPoint.value) - 8} width={width}
                colour={isColour ? selectedPoint.source : null}
                text={[shorten(getAnswerLabel(question, selectedPoint.value), 16), formatDay(selectedPoint.day, withYear)].filter(Boolean).join(' · ')}
              />
            )}
          </G>
        }
      >
        {comparedRidges.map((range, i) => (
          <Mountain key={'compared' + i} id={'compared' + i} points={range} base={HORIZON} ramp={comparedRamp} />
        ))}
        {ranges.map((range, i) => (
          <Mountain key={'main' + i} id={'main' + i} base={HORIZON} ramp={ramp}
            points={ridgeOutline(range, getX, getY, HORIZON)}
            stops={isColour ? getColourStops(range) : null} />
        ))}
        {!isColour && <Path d={hairlinesPath(positions, HORIZON)} stroke="#fff" strokeOpacity={0.22} strokeWidth={0.7} />}
        {!isColour && <Path d={dotsPath(positions, dotRadius)} fill={Theme.gold} stroke={Theme.goldEdge} strokeWidth={0.6} />}
        {selectedPoint && (
          <G>
            <Defs><VerticalGradient id="beam" colours={Theme.beam} opacities={[1, 0.75]} /></Defs>
            <Rect x={getX(selectedPoint.day) - 1.5} y={getY(selectedPoint.value)} width={3}
              height={Math.max(0.1, HORIZON - getY(selectedPoint.value))} rx={1.5} fill="url(#beam)" />
            <GoldDot x={getX(selectedPoint.day)} y={getY(selectedPoint.value)} r={4} colour={Theme.night} />
          </G>
        )}
      </Landscape>
      <CompareQuestions excludeQuestionId={question.id} selectedId={comparedId} onChange={setComparedId} />
    </View>
  );
};

/* Space for the labels of a vertical axis. */
function getAxisWidth(ticks) {
  return Math.max(32, 20 + Math.max(...ticks.map((t) => t.label.length)) * 6.6);
}

const styles = StyleSheet.create({
  periods: {
    marginHorizontal: -12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  segments: {
    flex: 1,
    marginHorizontal: 4,
  },
});

export default SingleQuestionTimeGraph;
