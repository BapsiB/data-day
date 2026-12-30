import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DataManager from '../dataManager.tsx';
import Theme, { softShadow } from '../theme';
import Icon from '../ui/icon';
import MiniMountain from './landscape/miniMountain';
import { isColourQuestion } from './landscape/questionValues';

/*
* A question in the list below the landscape. The circle shows or hides its mountain.
*/
const QuestionButtonVizz = ({ question, changeCallback, onOpen }) => {
  const canToggle = !isColourQuestion(question);
  const isVisible = DataManager.getQuestionVisibility(question.id);

  const toggleVisibility = () => {
    DataManager.setQuestionVisibility(question.id, !isVisible);
    changeCallback();
  };

  return (
    <View style={styles.row}>
      {canToggle
        ? <TouchableOpacity onPress={toggleVisibility} style={styles.toggle} accessibilityRole="switch"
            accessibilityState={{ checked: isVisible }} accessibilityLabel={'show the mountain of ' + question.text}>
            <View style={[styles.circle, { borderColor: question.getColour() }, isVisible && { backgroundColor: question.getColour() }]} />
          </TouchableOpacity>
        : <View style={styles.toggle}><Icon name="colour" size={20} colour={question.getColour()} weight={2} /></View>}
      <TouchableOpacity style={styles.button} onPress={onOpen} accessibilityRole="button">
        <Text style={styles.text}>{question.text}</Text>
        <View style={styles.mountain}>
          <MiniMountain question={question} width={76} height={34} days={30} fades={true} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: Theme.card,
    borderRadius: 20,
    ...softShadow,
  },
  toggle: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  button: {
    flex: 1,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
    paddingVertical: 8,
    fontFamily: Theme.fontMedium,
    fontSize: 15,
    lineHeight: 20,
    color: Theme.ink,
  },
  mountain: {
    width: 76,
    height: 34,
    marginLeft: 8,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 20,
    overflow: 'hidden',
  },
});

export default QuestionButtonVizz;
