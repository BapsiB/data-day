import React, { useMemo } from 'react';
import { PanResponder, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DataManager from '../dataManager';
import HeaderDate, { useSelectedDate } from '../headerDate';
import Theme from '../theme';
import { addDays, longDate, weekday } from '../Utils/dates';
import { dayNumber } from '../dataVizzScreen/landscape/geometry';
import ProgressRing from './progressRing';

const DAYS = 7;
const SWIPE = 40;

/* Share of the questions answered on that day, from 0 to 1. */
export function dayProgress(date) {
  const questions = DataManager.getQuestions();
  const answered = questions.filter((q) => (DataManager.getAnswerForQuestion(q.id, date) ?? null) !== null).length;
  return questions.length ? answered / questions.length : 0;
}

/*
* Seven days, today being the last one. A swipe goes to the seven days before or after.
* The ring around a day closes as its questions get answered.
*/
const WeekStrip = () => {
  const selected = useSelectedDate();
  const today = new Date();
  const weeksBack = Math.floor((dayNumber(today) - dayNumber(selected)) / DAYS);
  const last = addDays(today, -weeksBack * DAYS);
  const days = Array.from({ length: DAYS }, (_, i) => addDays(last, i - DAYS + 1));

  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy }) => Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy),
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) > SWIPE) {
        HeaderDate.setDate(addDays(HeaderDate.getDate(), dx > 0 ? -DAYS : DAYS));
      }
    },
  }), []);

  return (
    <View style={styles.container} {...swipe.panHandlers}>
      {days.map((day) => {
        const isSelected = dayNumber(day) === dayNumber(selected);
        const isToday = dayNumber(day) === dayNumber(today);
        const progress = dayProgress(day);
        return (
          <TouchableOpacity key={dayNumber(day)} style={styles.day} onPress={() => HeaderDate.setDate(day)} activeOpacity={0.5}
            accessibilityRole="button" accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${isToday ? 'today, ' : ''}${weekday(day)} ${longDate(day)}, ${Math.round(progress * 100)}% answered`}>
            <Text style={[styles.letter, isToday && styles.letterToday]}>{weekday(day)[0]}</Text>
            <View style={styles.circle}>
              <View style={StyleSheet.absoluteFill}>
                <ProgressRing size={CIRCLE} ratio={progress} fill={isSelected ? Theme.ink : 'none'} />
              </View>
              <Text style={[styles.number, isSelected && styles.numberSelected]}>{day.getDate()}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const CIRCLE = 36;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: Theme.gutter - 9, // the circles line up with the cards, not their cells.
  },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  letter: {
    fontFamily: Theme.fontMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Theme.inkSoft,
  },
  letterToday: {
    fontFamily: Theme.fontBold,
    color: Theme.ink,
  },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontFamily: Theme.fontMedium,
    fontSize: 14,
    color: Theme.ink,
  },
  numberSelected: {
    fontFamily: Theme.fontBold,
    color: '#fff',
  },
});

export default WeekStrip;
