import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnswerMountain from './answerComponents/answerMountain';
import AppState from './appState';
import Landscape, { GoldDot, Mountain } from './dataVizzScreen/landscape/landscape';
import { createDraft, isComplete, saveDraft } from './questionEditor/questionDraft';
import QuestionForm from './questionEditor/questionForm';
import SharedConstants from './sharedConstants';
import Theme, { mountainRamp } from './theme';
import { IconButton } from './ui/buttons';
import KeyboardSpace from './ui/keyboardSpace';
import SkyBackground from './Utils/skyBackground';

const INTRO_VERSION = 1;
const TYPES = SharedConstants.questionTypes;
const COLOURS = SharedConstants.coloursSet;

const IDEAS = [
  { text: 'how many coffees did i drink?', type: TYPES.QUESTION_TYPE_NUMBER },
  { text: 'what\'s my energy level?', type: TYPES.QUESTION_TYPE_INTENSITY },
  { text: 'how many pigeons did i see?', type: TYPES.QUESTION_TYPE_NUMBER },
  { text: 'did i go outside?', type: TYPES.QUESTION_TYPE_YES_NO },
  { text: 'how anxious did i feel?', type: TYPES.QUESTION_TYPE_INTENSITY },
  { text: 'how many hours did i sleep?', type: TYPES.QUESTION_TYPE_NUMBER },
  { text: 'did i meditate?', type: TYPES.QUESTION_TYPE_YES_NO },
  { text: 'what\'s the colour of my mood?', type: TYPES.QUESTION_TYPE_COLOUR },
  { text: 'did i eat bread?', type: TYPES.QUESTION_TYPE_YES_NO },
  { text: 'what colour was i wearing today?', type: TYPES.QUESTION_TYPE_COLOUR },
  { text: 'how social am i today?', type: TYPES.QUESTION_TYPE_INTENSITY },
  { text: 'did i remember my dream?', type: TYPES.QUESTION_TYPE_YES_NO },
];

/*
* The first steps: the artwork, an answer to play with, what the answers become, and a first question.
*/
const Intro = ({ callback }) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [isVisible, setIsVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(() => createDraft());
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AppState.getAppInfo().then((data) => setIsVisible(!(data && data.introVersion >= INTRO_VERSION)));
  }, []);

  if (!isVisible) {
    return null;
  }

  const steps = [null, <PlayStep />, <LandscapeStep />, <QuestionStep draft={draft} onChange={setDraft} />];
  const isLast = step === steps.length - 1;

  function finish() {
    setIsVisible(false);
    AppState.setIntroVersion(INTRO_VERSION);
    callback();
  }

  function goTo(newStep) {
    const direction = newStep > step ? 1 : -1;
    Animated.timing(slide, { toValue: -direction, duration: 200, useNativeDriver: true }).start(() => {
      setStep(newStep);
      slide.setValue(direction);
      Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
    });
  }

  function next() {
    if (isLast) {
      saveDraft(draft);
      finish();
    } else {
      goTo(step + 1);
    }
  }

  function pickIdea() {
    const others = IDEAS.filter((idea) => idea.text !== draft.text);
    setDraft({ ...draft, ...others[Math.floor(Math.random() * others.length)] });
  }

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal={true}>
      {step === 0
        ? <Image style={styles.artwork} source={require('../resources/splash.jpg')} />
        : <View style={StyleSheet.absoluteFill}><SkyBackground /></View>}
      <KeyboardSpace style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.header}>
          {step > 0 ? <IconButton name="left" label="back" onPress={() => goTo(step - 1)} /> : <View />}
          <IconButton name="close" label="skip" onPress={finish} />
        </View>
        <Animated.View style={[styles.content, {
          opacity: slide.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
          transform: [{ translateX: slide.interpolate({ inputRange: [-1, 1], outputRange: [-width / 3, width / 3] }) }],
        }]}>
          {steps[step]}
        </Animated.View>
        <View style={styles.footer}>
          <View style={styles.footerSide}>
            {isLast && <IconButton name="dice" label="suggest a question" onPress={pickIdea} />}
          </View>
          <View style={styles.dots}>
            {steps.map((_, i) => <View key={i} style={[styles.dot, i === step && styles.dotCurrent]} />)}
          </View>
          <View style={[styles.footerSide, styles.footerEnd]}>
            <IconButton name={isLast ? 'check' : 'right'} label={isLast ? 'done' : 'next'} solid={true}
              disabled={isLast && !isComplete(draft)} onPress={next} />
          </View>
        </View>
      </KeyboardSpace>
    </View>
  );
};

/* The mountain goes up and down on its own, until a finger takes over. */
const PlayStep = () => {
  const { width } = useWindowDimensions();
  const [ratio, setRatio] = useState(0.1);
  const timer = useRef(null);

  useEffect(() => {
    let time = 0;
    timer.current = setInterval(() => {
      time += 0.04;
      setRatio(0.5 - 0.4 * Math.cos(time * 1.6));
    }, 40);
    return () => clearInterval(timer.current);
  }, []);

  function change(newRatio) {
    clearInterval(timer.current);
    setRatio(newRatio);
  }

  return (
    <View style={styles.centered}>
      <Text style={styles.question}>how many coffees today?</Text>
      <AnswerMountain width={width - 2 * Theme.gutter} colour={COLOURS[3]} label="how many coffees today?"
        ratio={ratio} step={0.125} valueText={Math.round(ratio * 8)} low="0" high="8" onChange={change} onCommit={change} />
    </View>
  );
};

const RANGE = [
  { colour: COLOURS[3], points: [[0, 0.42], [0.1, 0.5], [0.2, 0.78], [0.29, 1], [0.38, 0.82], [0.48, 0.55], [0.6, 0.4], [0.75, 0.3], [1, 0.22]] },
  { colour: COLOURS[1], points: [[0, 0.1], [0.3, 0.2], [0.45, 0.42], [0.56, 0.62], [0.66, 0.84], [0.76, 0.66], [0.88, 0.58], [1, 0.4]] },
  { colour: COLOURS[4], points: [[0, 0.3], [0.1, 0.4], [0.2, 0.56], [0.3, 0.5], [0.42, 0.3], [0.6, 0.16], [1, 0.08]] },
  { colour: COLOURS[9], points: [[0, 0.06], [0.25, 0.1], [0.42, 0.26], [0.55, 0.46], [0.66, 0.36], [0.82, 0.2], [1, 0.12]] },
];

/* The answers of many days become a landscape. */
const LandscapeStep = () => {
  const width = useWindowDimensions().width - 2 * Theme.gutter;
  const horizon = 268;
  const height = 348;
  const place = ([x, y]) => [x * width, horizon - y * 180];

  return (
    <View style={styles.centered}>
      <Landscape width={width} height={height} horizon={horizon} accessibilityLabel="each question becomes a mountain">
        {RANGE.map(({ colour, points }, i) => (
          <Mountain key={i} id={'intro' + i} base={horizon} ramp={mountainRamp(colour)} points={points.map(place)} />
        ))}
        {RANGE.map(({ points }, i) => {
          const [x, y] = place(points.reduce((best, p) => p[1] > best[1] ? p : best));
          return <GoldDot key={i} x={x} y={y - 16} r={3} />;
        })}
      </Landscape>
    </View>
  );
};

const QuestionStep = ({ draft, onChange }) => (
  <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <QuestionForm draft={draft} onChange={onChange} />
  </ScrollView>
);

const styles = StyleSheet.create({
  artwork: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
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
  content: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  question: {
    fontFamily: Theme.fontMedium,
    fontSize: 24,
    lineHeight: 32,
    color: Theme.ink,
    textAlign: 'center',
  },
  form: {
    paddingBottom: 24,
  },
  footer: {
    height: 64,
    paddingHorizontal: Theme.gutter,
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerSide: {
    width: Theme.touch,
  },
  footerEnd: {
    alignItems: 'flex-end',
  },
  dots: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(65, 59, 71, 0.25)',
  },
  dotCurrent: {
    width: 20,
    backgroundColor: Theme.ink,
  },
});

export default Intro;
