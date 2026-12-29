import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Path, Rect, G, Defs } from 'react-native-svg';
import DataManager from '../dataManager.tsx';
import Theme, { mountainRamp } from '../theme';
import CompareQuestions from './compareQuestions';
import Landscape, { GoldDot, Label, Mountain, Pill, VerticalGradient } from './landscape/landscape';
import { axisTicks, curvePath, dotsPath, formatDay, hairlinesPath, ridgeOutline, ridges, rollingAverage } from './landscape/geometry';
import {
  getAnswerLabel, getLimits, getPoints, isColourQuestion, isIntensityQuestion, isYesNoQuestion, shorten,
} from './landscape/questionValues';

const HEIGHT = 300;
const HORIZON = 232;
const TOP = 66;
const AVERAGE_DAYS = 7;
const MIN_DAYS = 7; // a shorter history would give a very stretched mountain.

const PERIODS = [
  { label: 'month', days: 30 },
  { label: '3 months', days: 90 },
  { label: 'year', days: 365 },
  { label: 'all', days: null },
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
      <Landscape width={width} height={HEIGHT} horizon={HORIZON} title="over time"
        front={<Label size={13} x={width / 2} y={HORIZON - 70} textAnchor="middle">no answers yet</Label>} />
    );
  }

  const firstDay = points[0].day;
  const lastDay = points[points.length - 1].day;
  const days = PERIODS[period].days;
  const to = days ? lastDay - pagesBack * days : lastDay;
  const from = Math.min(to - MIN_DAYS + 1, days ? Math.max(firstDay, to - days + 1) : firstDay);
  const canGoBack = days !== null && from > firstDay;

  const { min, max } = getLimits(question, points);
  const ticks = getTicks();
  const left = Math.max(30, 14 + Math.max(...ticks.map((t) => t.label.length)) * 6.4);
  const right = width - 14;
  const getX = (day) => left + (day - from) * (right - left) / (to - from);
  const getY = (value, limits = { min, max }) => HORIZON - (value - limits.min) / (limits.max - limits.min) * (HORIZON - TOP);

  const visible = points.filter((p) => p.day >= from && p.day <= to);
  const ranges = ridges(rollingAverage(points, from, to, AVERAGE_DAYS));
  const positions = visible.map((p) => [getX(p.day), getY(p.value)]);
  const dotRadius = Math.max(1, Math.min(2.6, (right - left) / (to - from + 1) * 0.42));
  const selectedPoint = visible.find((p) => p.day === selected);
  const ramp = mountainRamp(question.getColour());

  function getCaption() {
    if (isColour) {
      return 'height: how light the colour is';
    }
    return (isYesNoQuestion(question) ? 'mountain: share of yes over 7 days' : 'mountain: 7-day average') + ' · dots: answers';
  }

  function getTicks() {
    if (isColour) {
      return [{ value: 0, label: 'dark' }, { value: 1, label: 'light' }];
    }
    if (isYesNoQuestion(question)) {
      return [{ value: 0, label: 'no' }, { value: 1, label: 'yes' }];
    }
    const values = isIntensityQuestion(question) ? [min, (min + max) / 2, max] : axisTicks(min, max);
    return values.map((value) => ({ value, label: shorten(getAnswerLabel(question, value), 9) }));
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
    if (!comparedPoints.length) {
      return [];
    }
    const limits = getLimits(compared, comparedPoints);
    return ridges(rollingAverage(comparedPoints, from, to, AVERAGE_DAYS))
      .map((range) => ridgeOutline(range, getX, (value) => getY(value, limits), HORIZON));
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
        {PERIODS.map((p, i) => (
          <TouchableOpacity key={p.label} onPress={() => changePeriod(i)} style={[styles.chip, i === period && styles.chipSelected]}
            accessibilityRole="button" accessibilityState={{ selected: i === period }}>
            <Text style={[styles.chipText, i === period && styles.chipTextSelected]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Landscape
        width={width} height={HEIGHT} horizon={HORIZON}
        title="over time"
        subtitle={selectedPoint ? null : 'tap a day'}
        onPick={pick}
        accessibilityLabel={`${question.text} from ${formatDay(from, true)} to ${formatDay(to, true)}, ${visible.length} ${visible.length === 1 ? 'answer' : 'answers'}`}
        behind={ticks.map((t) => (
          <G key={t.value}>
            <Path d={`M${left - 4},${getY(t.value)}H${width}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={0.8} />
            <Label x={left - 9} y={getY(t.value) + (t.value === min ? -3 : 4)} textAnchor="end">{t.label}</Label>
          </G>
        ))}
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
            <Rect x={getX(selectedPoint.day) - 2.5} y={getY(selectedPoint.value)} width={5}
              height={Math.max(0.1, HORIZON - getY(selectedPoint.value))} rx={2} fill="url(#beam)" />
            <GoldDot x={getX(selectedPoint.day)} y={getY(selectedPoint.value)} r={4} colour={Theme.night} />
          </G>
        )}
      </Landscape>
      <View style={styles.pager}>
        <Pager text="‹ earlier" enabled={canGoBack} onPress={() => turnPage(1)} />
        <Text style={styles.caption}>
          {getCaption()}
        </Text>
        <Pager text="later ›" enabled={pagesBack > 0} onPress={() => turnPage(-1)} />
      </View>
      <CompareQuestions excludeQuestionId={question.id} selectedId={comparedId} onChange={setComparedId} />
    </View>
  );
};

const Pager = ({ text, enabled, onPress }) => (
  <TouchableOpacity onPress={onPress} disabled={!enabled} style={{ opacity: enabled ? 1 : 0 }} hitSlop={10} accessibilityRole="button">
    <Text style={styles.pagerText}>{text}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  periods: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 16,
    marginHorizontal: 3,
  },
  chipSelected: {
    backgroundColor: Theme.sky,
  },
  chipText: {
    fontFamily: Theme.font,
    fontSize: 13,
    color: Theme.inkSoft,
  },
  chipTextSelected: {
    fontFamily: Theme.fontBold,
    color: Theme.ink,
  },
  pager: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginHorizontal: 8,
  },
  pagerText: {
    fontFamily: Theme.fontBold,
    fontSize: 12,
    color: Theme.mauve,
  },
  caption: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Theme.font,
    fontSize: 11,
    color: Theme.inkSoft,
  },
});

export default SingleQuestionTimeGraph;
