import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import SharedConstants from './sharedConstants.js';
import DataManager from './dataManager.tsx';
import AnswerYesNo from './answerComponents/answerYesNo.js';
import AnswerSlider from './answerComponents/answerSlider.js';
import AnswerNote from './answerComponents/answerNote.js';
import AnswerColour from './answerComponents/answerColour.js';
import { useSelectedDate } from './headerDate.js';
import Theme from './theme';
import { IconButton } from './ui/buttons';
import DayTitle from './ui/dayTitle';
import Dialog from './ui/dialog';
import Icon from './ui/icon';
import ProgressRing from './ui/progressRing';
import { isoDay } from './Utils/dates';

const TYPES = SharedConstants.questionTypes;
const ANSWERS = {
  [TYPES.QUESTION_TYPE_YES_NO]: AnswerYesNo,
  [TYPES.QUESTION_TYPE_NUMBER]: AnswerSlider,
  [TYPES.QUESTION_TYPE_INTENSITY]: AnswerSlider,
  [TYPES.QUESTION_TYPE_COLOUR]: AnswerColour,
  [TYPES.QUESTION_TYPE_NOTE]: AnswerNote,
};
const PAUSE = 450; // the answer stays visible for a moment before the next question comes.

/*
* One question to answer, with the other ones on its left and right.
* automaticNextQuestion: goes to the next question once an answer has been given.
*/
const AnswerScreen = ({ navigation, route }) => {
  const { id, onlyTakeUnanswered, automaticNextQuestion } = route.params;
  const date = useSelectedDate();
  const { width } = useWindowDimensions();
  const [question, setQuestion] = useState(DataManager.getQuestionWithId(id));
  const [isFinished, setIsFinished] = useState(false);
  const slide = useRef(new Animated.Value(0)).current;
  const isSliding = useRef(false);
  const pause = useRef(null);
  // The segments below the question show what has been answered.
  const refresh = React.useReducer((n) => n + 1, 0)[1];

  useEffect(() => () => clearTimeout(pause.current), []);

  if (!question) { // it has been deleted since.
    return null;
  }

  const Answer = ANSWERS[question.type];
  const isNote = question.isNote();

  function goTo(forward, onlyUnanswered) {
    clearTimeout(pause.current);
    if (isSliding.current) {
      return;
    }
    const next = DataManager.getNextQuestion(question.id, forward, !!onlyUnanswered, true, date);
    if (!next) {
      setIsFinished(true);
      return;
    }
    if (next.id === question.id) {
      return;
    }
    isSliding.current = true;
    const move = (toValue, easing) => Animated.timing(slide, { toValue, easing, duration: 180, useNativeDriver: true });
    move(forward ? -1 : 1, Easing.in(Easing.quad)).start(() => {
      setQuestion(next);
      slide.setValue(forward ? 1 : -1);
      move(0, Easing.out(Easing.quad)).start(() => { isSliding.current = false; });
    });
  }

  function answerGiven() {
    refresh();
    if (automaticNextQuestion) {
      clearTimeout(pause.current);
      pause.current = setTimeout(() => goTo(true, true), PAUSE);
    }
  }

  const goHome = () => navigation.navigate('Home', undefined, { pop: true });

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <IconButton name={isNote ? 'left' : 'close'} label="back" onPress={goHome} />
        <DayTitle small={true} />
        <View style={styles.headerSide} />
      </View>

      <Animated.View style={[styles.content, {
        opacity: slide.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
        transform: [{ translateX: slide.interpolate({ inputRange: [-1, 1], outputRange: [-width / 3, width / 3] }) }],
      }]}>
        <View style={[styles.question, isNote && styles.questionNote]}>
          <Text style={styles.questionText} adjustsFontSizeToFit={true} minimumFontScale={0.7} numberOfLines={3}>{question.text}</Text>
        </View>
        <View style={[styles.answer, isNote && styles.answerNote]}>
          <Answer key={question.id + isoDay(date)} question={question} date={date} callback={answerGiven} />
        </View>
      </Animated.View>

      {!isNote && (
        <View style={styles.footer}>
          <IconButton name="left" label="previous question" onPress={() => goTo(false, false)} />
          <Progress current={question.id} date={date} />
          <IconButton name="right" label="next question" onPress={() => goTo(true, onlyTakeUnanswered)} />
        </View>
      )}

      {isFinished && <Finished onClose={() => setIsFinished(false)} onDone={goHome} />}
    </View>
  );
};

/* A segment for each question, which gets its colour once it is answered. The current one is thicker. */
const Progress = ({ current, date }) => (
  <View style={styles.progress} accessible={false}>
    {DataManager.getQuestions().map((q) => {
      const isAnswered = (DataManager.getAnswerForQuestion(q.id, date) ?? null) !== null;
      return <View key={q.id} style={[styles.segment, q.id === current && styles.segmentCurrent, isAnswered && { backgroundColor: q.getColour() }]} />;
    })}
  </View>
);

const RING = 112;

/* Every question is answered: the ring of the day closes. */
const Finished = ({ onClose, onDone }) => {
  const [ratio, setRatio] = useState(0);
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const grow = new Animated.Value(0);
    grow.addListener(({ value }) => setRatio(value));
    Animated.timing(grow, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(({ finished }) => {
      if (finished) {
        Animated.spring(pop, { toValue: 1, useNativeDriver: true, bounciness: 14 }).start();
      }
    });
    return () => { grow.stopAnimation(); grow.removeAllListeners(); };
  }, [pop]);

  return (
    <Dialog onClose={onClose}>
      <View style={styles.finished} accessible={true} accessibilityLabel="everything is answered">
        <View style={StyleSheet.absoluteFill}><ProgressRing size={RING} weight={5} ratio={ratio} /></View>
        <Animated.View style={{ transform: [{ scale: pop }] }}><Icon name="check" size={56} weight={1.6} colour={Theme.gold} /></Animated.View>
      </View>
      <IconButton name="right" label="back to the home screen" solid={true} onPress={onDone} style={styles.done} />
    </Dialog>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 56,
    paddingHorizontal: Theme.gutter - 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSide: {
    width: Theme.touch,
  },
  content: {
    flex: 1,
  },
  question: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 80,
    maxHeight: 176,
    paddingHorizontal: 32,
    justifyContent: 'center',
  },
  questionNote: {
    flexGrow: 0,
  },
  answer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerNote: {
    justifyContent: 'flex-start',
  },
  questionText: {
    fontFamily: Theme.fontMedium,
    fontSize: 24,
    lineHeight: 32,
    color: Theme.ink,
    textAlign: 'center',
  },
  footer: {
    height: 64,
    paddingHorizontal: Theme.gutter - 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  progress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    gap: 4,
  },
  segment: {
    flex: 1,
    maxWidth: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: Theme.line,
  },
  segmentCurrent: {
    height: 10,
    borderRadius: 5,
  },
  finished: {
    width: RING,
    height: RING,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: {
    marginTop: 24,
  },
});

export default AnswerScreen;
