import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MiniMountain from './dataVizzScreen/landscape/miniMountain';
import { getAnswerLabel, isColourQuestion } from './dataVizzScreen/landscape/questionValues';
import Theme, { softShadow } from './theme';
import Icon from './ui/icon';
import { typeIcon, typeName } from './ui/questionTypes';

const HEIGHT = 96;
const MOUNTAIN_HEIGHT = 60;

/*
* A question on the home screen: its answer of the day, over the mountain of the last weeks.
*/
const QuestionButton = ({ question, answer, date, onPress }) => {
  const [width, setWidth] = useState(0);
  const isAnswered = answer !== null && answer !== undefined;
  const isColour = isColourQuestion(question);
  const label = isAnswered ? getAnswerLabel(question, answer) : '';

  return (
    <TouchableOpacity style={[styles.card, isAnswered && styles.cardAnswered]} onPress={onPress} activeOpacity={0.7}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="button" accessibilityLabel={`${question.text} ${isAnswered ? label || 'answered' : 'not answered'}`}>
      {width > 0 && (
        <View style={[styles.mountain, !isAnswered && styles.mountainQuiet]}>
          <MiniMountain question={question} width={width} height={MOUNTAIN_HEIGHT} upToDate={date} fades={true} />
        </View>
      )}
      <Text style={styles.text} numberOfLines={2}>{question.text}</Text>
      <View style={styles.answer}>
        {isAnswered
          ? <View style={[styles.dot, { backgroundColor: isColour ? answer : question.getColour() }, isColour && styles.swatch]} />
          : <View style={styles.empty}><Icon name="empty" size={16} colour={question.getColour()} weight={2.4} /></View>}
        {isAnswered && !isColour && <Text style={styles.answerText}>{label}</Text>}
      </View>
    </TouchableOpacity>
  );
};

/*
* The same question while the list is being edited. Only the grip moves it, a tap anywhere else opens it.
*/
export const QuestionButtonEdit = ({ question, onPress, onDrag, isDragged }) => (
  <View style={[styles.row, isDragged && styles.rowDragged]}>
    <TouchableOpacity style={styles.rowButton} onPress={onPress} activeOpacity={0.6}
      accessibilityRole="button" accessibilityLabel={`edit ${question.text}, ${typeName(question.type)}`}>
      <Icon name={typeIcon(question.type)} size={22} colour={question.getColour()} weight={2} />
      <Text style={styles.rowText} numberOfLines={2}>{question.text}</Text>
    </TouchableOpacity>
    {onDrag && (
      <TouchableOpacity style={styles.grip} onLongPress={onDrag} delayLongPress={80} activeOpacity={0.5}
        accessibilityRole="button" accessibilityLabel={`move ${question.text}`}>
        <Icon name="grip" colour={Theme.inkFaint} />
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  card: {
    height: HEIGHT,
    marginHorizontal: Theme.gutter,
    marginBottom: Theme.gap,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
    borderRadius: Theme.radius,
    backgroundColor: 'rgba(255, 253, 251, 0.55)',
  },
  cardAnswered: {
    backgroundColor: Theme.card,
    ...softShadow,
  },
  mountain: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: MOUNTAIN_HEIGHT,
    borderBottomLeftRadius: Theme.radius,
    borderBottomRightRadius: Theme.radius,
    overflow: 'hidden',
  },
  mountainQuiet: {
    opacity: 0.4,
  },
  text: {
    fontFamily: Theme.fontMedium,
    fontSize: 15,
    lineHeight: 20,
    color: Theme.ink,
  },
  answer: {
    height: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  empty: {
    marginLeft: -2, // the circle does not fill its icon.
  },
  swatch: {
    width: 40,
    height: 16,
    borderRadius: 8,
  },
  answerText: {
    fontFamily: Theme.fontBold,
    fontSize: 16,
    lineHeight: 20,
    color: Theme.ink,
  },

  row: {
    height: 64,
    marginHorizontal: Theme.gutter,
    marginBottom: Theme.gap,
    flexDirection: 'row',
    borderRadius: 20,
    backgroundColor: Theme.card,
    ...softShadow,
  },
  rowDragged: {
    shadowOpacity: 0.2,
    elevation: 8,
  },
  rowButton: {
    flex: 1,
    paddingLeft: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rowText: {
    flex: 1,
    fontFamily: Theme.fontMedium,
    fontSize: 15,
    lineHeight: 20,
    color: Theme.ink,
  },
  grip: {
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default QuestionButton;
