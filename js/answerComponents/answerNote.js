import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import DataManager from '../dataManager.tsx';
import Theme, { softShadow } from '../theme';
import ProgressRing from '../ui/progressRing';

const MAX_LENGTH = 500;

/*
* A page to write on. Each change is saved. The ring closes as the page fills up.
*/
const AnswerNote = ({ question, date }) => {
  const [text, setText] = useState(DataManager.getAnswerForQuestion(question.id, date) || '');

  function change(newText) {
    setText(newText);
    DataManager.setData(question.id, date, newText);
  }

  return (
    <View style={styles.page}>
      <TextInput
        style={styles.input}
        onChangeText={change}
        value={text}
        multiline={true}
        autoFocus={!text}
        maxLength={MAX_LENGTH}
        selectionColor={question.getColour()}
        accessibilityLabel={question.text}
      />
      <View style={styles.counter} accessible={true} accessibilityLabel={`${text.length} of ${MAX_LENGTH} characters`}>
        <ProgressRing size={20} weight={2.5} ratio={text.length / MAX_LENGTH} colour={question.getColour()} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  page: {
    alignSelf: 'stretch',
    height: 280,
    marginHorizontal: Theme.gutter,
    borderRadius: Theme.radius,
    backgroundColor: Theme.card,
    ...softShadow,
  },
  input: {
    flex: 1,
    padding: 20,
    paddingTop: 20,
    textAlignVertical: 'top',
    fontFamily: Theme.font,
    fontSize: 16,
    lineHeight: 26,
    color: Theme.ink,
  },
  counter: {
    alignSelf: 'flex-end',
    padding: 16,
  },
});

export default AnswerNote;
