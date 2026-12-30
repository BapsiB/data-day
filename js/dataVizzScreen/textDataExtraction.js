import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Theme, { softShadow } from '../theme';
import Icon from '../ui/icon';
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
  tiles.push({ name: 'since', text: formatDay(points[0].day, true) });

  function getNumberTiles() {
    const values = points.map((p) => p.value);
    const today = dayNumber(new Date());
    const recent = points.filter((p) => p.day > today - LAST_DAYS && p.day <= today).map((p) => p.value);
    const average = mean(values);
    if (isYesNoQuestion(question)) {
      const percent = (value) => Math.round(value * 100) + '%';
      return [
        { name: 'yes', text: percent(average) },
        getRecentTile(recent, average, percent),
      ];
    }
    return [
      { name: 'average', text: average.toFixed(1), detail: '± ' + mean(values.map((v) => Math.abs(v - average))).toFixed(1) },
      getRecentTile(recent, average, (value) => value.toFixed(1)),
    ];
  }

  /* The arrow compares it to the average of all the answers. */
  function getRecentTile(recent, average, format) {
    const name = 'last 30 days';
    if (recent.length < MIN_ANSWERS) {
      return { name, text: '–' };
    }
    const text = format(mean(recent));
    const isSame = text === format(average);
    return { name, text, trend: isSame ? null : mean(recent) > average ? 'rising' : 'falling' };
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
            : <View style={styles.row}>
                <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit={true}>{tile.text}</Text>
                {tile.detail && <Text style={styles.detail}>{tile.detail}</Text>}
                {tile.trend && <Icon name={tile.trend} size={20} colour={question.getColour()} weight={2.4} />}
              </View>}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.gap,
  },
  tile: {
    flexGrow: 1,
    flexBasis: '40%',
    height: 88,
    padding: 16,
    borderRadius: 20,
    backgroundColor: Theme.card,
    justifyContent: 'space-between',
    ...softShadow,
  },
  name: {
    fontFamily: Theme.fontMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Theme.inkSoft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: {
    flexShrink: 1,
    fontFamily: Theme.fontBold,
    fontSize: 22,
    lineHeight: 28,
    color: Theme.ink,
  },
  detail: {
    fontFamily: Theme.fontMedium,
    fontSize: 13,
    color: Theme.inkSoft,
  },
  swatch: {
    height: 24,
    borderRadius: 12,
  },
});

export default TextDataExtraction;
