import React, { useCallback, useReducer } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
import DataVisualisationSingleQuestion from './dataVisualisationSingleQuestion';
import OverviewLandscape from './overviewLandscape';
import QuestionVizzList from './questionVizzList.js';
import { isColourQuestion } from './landscape/questionValues';

const MARGIN = 14;

const Stack = createNativeStackNavigator();

const DataVisualisationScreen = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="All" component={DataVisualisationAll} />
    <Stack.Screen name="Question Vizz" component={DataVisualisationSingleQuestion} />
  </Stack.Navigator>
);

const DataVisualisationAll = ({ navigation }) => {
  const refresh = useReducer((n) => n + 1, 0)[1];
  // answers and questions change on other screens.
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const width = useWindowDimensions().width - 2 * MARGIN;
  const questions = DataManager.getQuestions();
  // the heights are quantities: a colour has none.
  const visible = questions.filter((q) => !isColourQuestion(q) && DataManager.getQuestionVisibility(q.id));

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <OverviewLandscape questions={visible} width={width} />
      <QuestionVizzList questions={questions} changeCallback={refresh}
        openQuestion={(questionId) => navigation.navigate('Question Vizz', { questionId })} />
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
  },
});

export default DataVisualisationScreen;
