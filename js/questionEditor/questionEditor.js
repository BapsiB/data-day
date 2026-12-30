import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
import { Button, IconButton } from '../ui/buttons';
import KeyboardSpace from '../ui/keyboardSpace';
import Dialog, { DialogActions } from '../ui/dialog';
import { createDraft, isComplete, saveDraft } from './questionDraft';
import QuestionForm from './questionForm';

/*
* Creates a question, or changes the one given by "questionID".
*/
const QuestionEditor = ({ navigation, route }) => {
  const { questionID, startType } = route.params || {};
  const question = questionID === undefined ? null : DataManager.getQuestionWithId(questionID);
  const [draft, setDraft] = useState(() => createDraft(question, startType));
  const [isDeleting, setIsDeleting] = useState(false);

  // The question no longer exists (it has just been deleted). This has to come after the hooks.
  if (questionID !== undefined && !question) {
    return null;
  }

  const save = () => {
    saveDraft(draft, question);
    navigation.navigate('Home', undefined, { pop: true });
  };

  const remove = () => {
    setIsDeleting(false);
    DataManager.deleteQuestion(question.id);
    navigation.goBack();
  };

  return (
    <KeyboardSpace style={styles.screen}>
      <View style={styles.header}>
        <IconButton name="close" label="back" onPress={() => navigation.goBack()} />
        <View style={styles.actions}>
          {question && <IconButton name="trash" label="delete the question" colour={Theme.danger} onPress={() => setIsDeleting(true)} />}
          <IconButton name="check" label="save" solid={true} disabled={!isComplete(draft)} onPress={save} />
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <QuestionForm draft={draft} onChange={setDraft} lockType={!!question} />
      </ScrollView>
      {isDeleting && (
        <Dialog icon="trash" danger={true} title="Delete this question?" message="This can't be undone." onClose={() => setIsDeleting(false)}>
          <DialogActions>
            <Button text="Cancel" kind="quiet" onPress={() => setIsDeleting(false)} />
            <Button text="Delete" kind="danger" onPress={remove} />
          </DialogActions>
        </Dialog>
      )}
    </KeyboardSpace>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 56,
    paddingLeft: Theme.gutter - 8,
    paddingRight: Theme.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  content: {
    paddingBottom: 32,
  },
});

export default QuestionEditor;
