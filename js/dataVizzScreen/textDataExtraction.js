import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Theme from '../theme';
import Utils from '../utils.js';
import { dayNumber, formatDay } from './landscape/geometry';
import { getPoints, isColourQuestion, isYesNoQuestion } from './landscape/questionValues';

const LAST_DAYS = 30;
const MIN_ANSWERS = 8; // to give an average over the last days.

const mean = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;

/*
* The key numbers of a question.
*/
const TextDataExtraction = ({ data, question }) => {
  const points = getPoints(question, data);
  if (!points.length) {
    return null;
  }

  const tiles = isColourQuestion(question) ? getColourTiles() : getNumberTiles();
  tiles.push({ name: 'answers', text: String(points.length) });
  tiles.push({ name: 'first answer', text: formatDay(points[0].day, true) });

  function getNumberTiles() {
    const values = points.map((p) => p.value);
    const today = dayNumber(new Date());
    const recent = points.filter((p) => p.day > today - LAST_DAYS && p.day <= today).map((p) => p.value);
    const average = mean(values);
    if (isYesNoQuestion(question)) {
      const percent = (value) => Math.round(value * 100) + '%';
      return [
        { name: 'yes', text: percent(average) },
        { name: 'yes, last 30 days', text: recent.length >= MIN_ANSWERS ? percent(mean(recent)) : 'not enough data' },
      ];
    }
    return [
      { name: 'average', text: average.toFixed(1) },
      { name: 'last 30 days', text: recent.length >= MIN_ANSWERS ? mean(recent).toFixed(1) : 'not enough data' },
      { name: 'usual deviation', text: '± ' + mean(values.map((v) => Math.abs(v - average))).toFixed(1) },
    ];
  }

  function getColourTiles() {
    const colours = data.map((d) => Utils.hexToHSL(d.value)).filter((c) => Number.isFinite(c.h));
    const average = (key) => mean(colours.map((c) => c[key]));
    return [{ name: 'average colour', colour: `hsl(${average('h')}, ${average('s')}%, ${average('l')}%)` }];
  }

  return (
    <View style={styles.container}>
      {tiles.map((tile) => (
        <View key={tile.name} style={styles.tile} accessible={true}>
          <Text style={styles.name}>{tile.name}</Text>
          {tile.colour
            ? <View style={[styles.swatch, { backgroundColor: tile.colour }]} />
            : <Text style={[styles.value, tile.text.length > 7 && styles.valueLong]}>{tile.text}</Text>}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -5,
  },
  tile: {
    flexGrow: 1,
    flexBasis: '28%',
    minHeight: 74,
    margin: 5,
    padding: 13,
    borderRadius: 18,
    backgroundColor: Theme.card,
    justifyContent: 'space-between',
  },
  name: {
    fontFamily: Theme.font,
    fontSize: 12,
    color: Theme.inkSoft,
  },
  value: {
    fontFamily: Theme.fontBold,
    fontSize: 21,
    color: Theme.ink,
  },
  valueLong: {
    fontSize: 14,
  },
  swatch: {
    height: 22,
    borderRadius: 11,
  },
});

export default TextDataExtraction;
