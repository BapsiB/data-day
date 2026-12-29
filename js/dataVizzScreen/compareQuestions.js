import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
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
      <Text style={styles.title}>compare with</Text>
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
        {questions.map((q) => {
          const isSelected = q.id === selectedId;
          return (
            <TouchableOpacity key={q.id} style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onChange(isSelected ? null : q.id)}
              accessibilityRole="button" accessibilityState={{ selected: isSelected }}>
              <View style={[styles.dot, { backgroundColor: q.getColour() }]} />
              <Text style={styles.text}>{shorten(q.text, 28)}</Text>
              {isSelected && <Text style={styles.text}>  ×</Text>}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      {selectedId !== null && <Text style={styles.note}>each mountain uses the scale of its own question</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 14,
  },
  title: {
    fontFamily: Theme.fontBold,
    fontSize: 13,
    color: Theme.ink,
    marginLeft: 8,
    marginBottom: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.card,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: Theme.sky,
    borderColor: Theme.mauve,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 7,
  },
  text: {
    fontFamily: Theme.font,
    fontSize: 13,
    color: Theme.ink,
  },
  note: {
    fontFamily: Theme.font,
    fontSize: 11,
    color: Theme.inkSoft,
    marginLeft: 8,
    marginTop: 8,
  },
});

export default CompareQuestions;
