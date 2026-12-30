import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import DataManager from '../dataManager';
import { useSelectedDate } from '../headerDate.js';
import QuestionButton, { QuestionButtonEdit } from '../questionButton';
import SharedConstants from '../sharedConstants.js';
import Theme, { softShadow } from '../theme';
import { IconButton } from '../ui/buttons';
import DayTitle from '../ui/dayTitle';
import Icon from '../ui/icon';
import ProgressRing from '../ui/progressRing';
import WeekStrip, { dayProgress } from '../ui/weekStrip';

/*
* The home screen: the selected day, and what has been answered.
*/
const MeasuresScreen = ({ navigation }) => {
  const date = useSelectedDate();
  const [isEditMode, setIsEditMode] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [notes, setNotes] = useState([]);
  const [dropCount, setDropCount] = useState(0);
  const refresh = useReducer((n) => n + 1, 0)[1];

  const update = useCallback(() => {
    setQuestions(DataManager.getQuestions());
    setNotes(DataManager.getNotes());
  }, []);

  useEffect(() => {
    DataManager.addQuestionsListener('MeasuresScreen', update);
    // The answers are loaded after the questions.
    DataManager.setAnswersUpdateListener(refresh);
    return () => {
      DataManager.removeQuestionsListener('MeasuresScreen');
      DataManager.setAnswersUpdateListener(() => {});
    };
  }, [update, refresh]);

  // Answers change on other screens.
  useFocusEffect(update);

  const reorderQuestions = (data) => {
    setDropCount((count) => count + 1);
    DataManager.reorderQuestions(data.map((question) => question.id));
  };

  const editQuestion = (questionID) => navigation.navigate('Question Editor', { questionID });
  const answer = (id) => navigation.navigate('Answer Screen', { id, onlyTakeUnanswered: false, automaticNextQuestion: false });
  const addQuestion = () => navigation.navigate('Question Editor', { startType: SharedConstants.questionTypes.QUESTION_TYPE_YES_NO });

  const answerAll = () => {
    const next = DataManager.getNextQuestionUnrespondedInArray(0, date);
    if (next) {
      navigation.navigate('Answer Screen', { id: next.id, onlyTakeUnanswered: true, automaticNextQuestion: true });
    }
  };

  const addButton = (
    <TouchableOpacity style={[styles.add, isEditMode && styles.addAbove]} onPress={addQuestion} activeOpacity={0.5} accessibilityRole="button" accessibilityLabel="add a question">
      <Icon name="plus" colour={Theme.inkSoft} />
    </TouchableOpacity>
  );

  const footer = (
    <View>
      {isEditMode
        ? notes.map((note) => <QuestionButtonEdit key={note.id} question={note} onPress={() => editQuestion(note.id)} />)
        : notes.map((note) => <Note key={note.id} note={note} text={DataManager.getAnswerForQuestion(note.id, date)} onPress={() => answer(note.id)} />)}
      {!isEditMode && addButton}
    </View>
  );

  const list = {
    data: questions,
    ListHeaderComponent: isEditMode ? addButton : null,
    ListFooterComponent: footer,
    contentContainerStyle: styles.list,
    showsVerticalScrollIndicator: false,
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <DayTitle />
        <View style={styles.actions}>
          {(questions.length > 0 || notes.length > 0) && <IconButton
            name={isEditMode ? 'check' : 'pencil'} label={isEditMode ? 'done' : 'edit the questions'} solid={isEditMode}
            onPress={() => setIsEditMode(!isEditMode)} />}
          {questions.length > 0 && !isEditMode && <AnswerAll progress={dayProgress(date)} onPress={answerAll} />}
        </View>
      </View>
      <WeekStrip />
      {isEditMode ? (
        <DraggableFlatList
          {...list}
          containerStyle={styles.container}
          renderItem={({ item, drag, isActive }) => (
            <QuestionButtonEdit question={item} onPress={() => editQuestion(item.id)} onDrag={drag} isDragged={isActive} />
          )}
          // New keys after each drop: react-native-draggable-flatlist 4.0.3 otherwise leaves
          // the cards shifted out of place on React Native's new architecture.
          keyExtractor={(item) => item.id + '-' + dropCount}
          onDragEnd={({ data }) => reorderQuestions(data)}
        />
      ) : (
        <FlatList
          {...list}
          renderItem={({ item }) => (
            <QuestionButton question={item} date={date} answer={DataManager.getAnswerForQuestion(item.id, date)} onPress={() => answer(item.id)} />
          )}
          keyExtractor={(item) => item.id}
        />
      )}
    </View>
  );
};

/* Starts with the questions which have no answer yet. The ring shows how far the day is. */
const AnswerAll = ({ progress, onPress }) => (
  <TouchableOpacity style={styles.answerAll} onPress={onPress} disabled={progress === 1} activeOpacity={0.5}
    accessibilityRole="button" accessibilityLabel={progress === 1 ? 'everything is answered' : 'answer the remaining questions'}>
    <View style={StyleSheet.absoluteFill}>
      <ProgressRing size={Theme.touch} ratio={progress} weight={3} fill={progress === 1 ? Theme.gold : Theme.card} />
    </View>
    <Icon name={progress === 1 ? 'check' : 'play'} size={22} filled={progress !== 1} colour={progress === 1 ? '#fff' : Theme.ink} />
  </TouchableOpacity>
);

const Note = ({ note, text, onPress }) => (
  <TouchableOpacity style={styles.note} onPress={onPress} activeOpacity={0.7}
    accessibilityRole="button" accessibilityLabel={`${note.text} ${text || 'empty'}`}>
    <View style={styles.noteHeader}>
      <Icon name="note" size={18} colour={note.getColour()} weight={2} />
      <Text style={styles.noteTitle} numberOfLines={1}>{note.text}</Text>
    </View>
    {!!text && <Text style={styles.noteText} numberOfLines={3}>{text}</Text>}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 56,
    paddingLeft: Theme.gutter,
    paddingRight: Theme.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  answerAll: {
    width: Theme.touch,
    height: Theme.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  note: {
    marginHorizontal: Theme.gutter,
    marginBottom: Theme.gap,
    padding: 20,
    gap: 8,
    borderRadius: Theme.radius,
    backgroundColor: Theme.card,
    ...softShadow,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noteTitle: {
    flex: 1,
    fontFamily: Theme.fontMedium,
    fontSize: 15,
    lineHeight: 20,
    color: Theme.ink,
  },
  noteText: {
    fontFamily: Theme.font,
    fontSize: 14,
    lineHeight: 22,
    color: Theme.inkSoft,
  },
  add: {
    height: 56,
    marginHorizontal: Theme.gutter,
    borderRadius: Theme.radius,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#d5c0b8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addAbove: {
    marginBottom: Theme.gap,
  },
});

export default MeasuresScreen;
