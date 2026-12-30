import React, { useCallback, useReducer } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
import { skyLayout } from '../Utils/skyBackground';
import DataVisualisationSingleQuestion from './dataVisualisationSingleQuestion';
import OverviewLandscape from './overviewLandscape';
import QuestionVizzList from './questionVizzList.js';
import { isColourQuestion } from './landscape/questionValues';

const Stack = createNativeStackNavigator();

const DataVisualisationScreen = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }} screenLayout={skyLayout}>
    <Stack.Screen name="All" component={DataVisualisationAll} />
    <Stack.Screen name="Question Vizz" component={DataVisualisationSingleQuestion} />
  </Stack.Navigator>
);

const DataVisualisationAll = ({ navigation }) => {
  const refresh = useReducer((n) => n + 1, 0)[1];
  // answers and questions change on other screens.
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const width = useWindowDimensions().width - 2 * Theme.gutter;
  const questions = DataManager.getQuestions();
  // the heights are quantities: a colour has none.
  const visible = questions.filter((q) => !isColourQuestion(q) && DataManager.getQuestionVisibility(q.id));

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <OverviewLandscape questions={visible} width={width} />
      <QuestionVizzList questions={questions} changeCallback={refresh}
        openQuestion={(questionId) => navigation.navigate('Question Vizz', { questionId })} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Theme.gutter,
    paddingTop: 12,
    paddingBottom: 24,
  },
});

export default DataVisualisationScreen;
