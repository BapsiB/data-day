import React from 'react';
import { StyleSheet, View } from 'react-native';
import QuestionButtonVizz from './questionButton.js';

const QuestionVizzList = ({ questions, changeCallback, openQuestion }) => (
  <View style={styles.container}>
    {questions.map((q) => (
      <QuestionButtonVizz key={q.id} question={q} changeCallback={changeCallback} onOpen={() => openQuestion(q.id)} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
});

export default QuestionVizzList;
