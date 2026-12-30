import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
import Icon from '../ui/icon';
import { isColourQuestion, shorten } from './landscape/questionValues';

/*
* Lets the user add the mountain of another question behind the current one. onChange receives its id, or null.
*/
const CompareQuestions = ({ excludeQuestionId, selectedId, onChange }) => {
  const questions = DataManager.getQuestions().filter((q) => q.id != excludeQuestionId && !isColourQuestion(q));
  if (!questions.length) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Icon name="compare" size={22} colour={Theme.inkFaint} />
        {questions.map((q) => {
          const isSelected = q.id === selectedId;
          return (
            <TouchableOpacity key={q.id} style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onChange(isSelected ? null : q.id)}
              accessibilityRole="button" accessibilityLabel={'compare with ' + q.text} accessibilityState={{ selected: isSelected }}>
              <View style={[styles.dot, { backgroundColor: q.getColour() }]} />
              <Text style={styles.text}>{shorten(q.text, 28)}</Text>
              {isSelected && <Icon name="close" size={16} weight={2} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  // The chips slide up to the sides of the screen.
  container: {
    marginTop: 12,
    marginHorizontal: -Theme.gutter,
  },
  content: {
    paddingHorizontal: Theme.gutter,
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    height: 40,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: Theme.card,
  },
  chipSelected: {
    borderColor: Theme.ink,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontFamily: Theme.fontMedium,
    fontSize: 13,
    color: Theme.ink,
  },
});

export default CompareQuestions;
