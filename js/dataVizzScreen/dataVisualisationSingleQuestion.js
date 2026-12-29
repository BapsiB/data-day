import React, { useCallback, useReducer } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
import RepartitionGraph from './repartitionGraph.js';
import RepartitionGraphColours from './repartitionGraphColours';
import SingleQuestionTimeGraph from './singleQuestionTimeGraph';
import TextDataExtraction from './textDataExtraction';
import { isColourQuestion } from './landscape/questionValues';

const MARGIN = 14;

const DataVisualisationSingleQuestion = (props) => {
  const refresh = useReducer((n) => n + 1, 0)[1];
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const width = useWindowDimensions().width - 2 * MARGIN;
  const question = DataManager.getQuestionWithId(props.route.params.questionId);
  if (!question) { // it has been deleted since.
    return null;
  }

  const data = question.getArrayValues({ normalizeValue: false });
  const Repartition = isColourQuestion(question) ? RepartitionGraphColours : RepartitionGraph;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.side} onPress={() => props.navigation.goBack()} hitSlop={10} accessibilityRole="button" accessibilityLabel="back">
          <Text style={styles.back}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.questionText} adjustsFontSizeToFit={true} numberOfLines={2}>{question.text}</Text>
        <View style={styles.side} />
      </View>
      <SingleQuestionTimeGraph data={data} question={question} width={width} />
      <Repartition data={data} question={question} width={width} />
      <TextDataExtraction data={data} question={question} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Theme.mist,
  },
  content: {
    padding: MARGIN,
    paddingBottom: 30,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  side: {
    width: 28,
  },
  back: {
    fontFamily: Theme.font,
    fontSize: 32,
    lineHeight: 36,
    color: Theme.mauve,
  },
  questionText: {
    flex: 1,
    color: Theme.ink,
    fontSize: 21,
    fontFamily: Theme.fontBold,
    textAlign: 'center',
  },
});

export default DataVisualisationSingleQuestion;
