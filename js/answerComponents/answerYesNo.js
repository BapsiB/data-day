import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import DataManager from '../dataManager.tsx';
import Theme, { softShadow } from '../theme';
import Icon from '../ui/icon';
import ClearAnswer from './clearAnswer';

const CHOICES = [
  { value: 1, icon: 'check', label: 'yes' },
  { value: 0, icon: 'close', label: 'no' },
];

const AnswerYesNo = ({ question, date, callback }) => {
  const [answer, setAnswer] = useState(DataManager.getAnswerForQuestion(question.id, date) ?? null);

  const choose = (value) => {
    DataManager.setData(question.id, date, value);
    setAnswer(value);
    callback();
  };

  return (
    <>
      <View style={styles.choices}>
        {CHOICES.map(({ value, icon, label }) => {
          const isSelected = answer !== null && answer == value;
          return (
            <TouchableOpacity key={label} style={[styles.choice, isSelected && { backgroundColor: question.getColour() }]}
              onPress={() => choose(value)} activeOpacity={0.7}
              accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: isSelected }}>
              <Icon name={icon} size={48} weight={1.3} colour={isSelected ? '#fff' : Theme.ink} />
            </TouchableOpacity>
          );
        })}
      </View>
      <ClearAnswer question={question} date={date} visible={answer !== null} onClear={() => setAnswer(null)} />
    </>
  );
};

const styles = StyleSheet.create({
  choices: {
    flexDirection: 'row',
    gap: 24,
  },
  choice: {
    width: 136,
    height: 136,
    borderRadius: 68,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.card,
    ...softShadow,
  },
});

export default AnswerYesNo;
