import React, { useCallback, useReducer } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
import { IconButton } from '../ui/buttons';
import RepartitionGraph from './repartitionGraph.js';
import RepartitionGraphColours from './repartitionGraphColours';
import SingleQuestionTimeGraph from './singleQuestionTimeGraph';
import TextDataExtraction from './textDataExtraction';
import { isColourQuestion } from './landscape/questionValues';

const DataVisualisationSingleQuestion = (props) => {
  const refresh = useReducer((n) => n + 1, 0)[1];
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const width = useWindowDimensions().width - 2 * Theme.gutter;
  const question = DataManager.getQuestionWithId(props.route.params.questionId);
  if (!question) { // it has been deleted since.
    return null;
  }

  const data = question.getArrayValues({ normalizeValue: false });
  const Repartition = isColourQuestion(question) ? RepartitionGraphColours : RepartitionGraph;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <IconButton name="left" label="back" onPress={() => props.navigation.goBack()} />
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
  content: {
    paddingHorizontal: Theme.gutter,
    paddingBottom: 24,
    gap: 20,
  },
  header: {
    minHeight: 56,
    marginHorizontal: -12,
    marginBottom: -8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: {
    width: Theme.touch,
  },
  questionText: {
    flex: 1,
    fontFamily: Theme.fontBold,
    fontSize: 18,
    lineHeight: 24,
    color: Theme.ink,
    textAlign: 'center',
  },
});

export default DataVisualisationSingleQuestion;
