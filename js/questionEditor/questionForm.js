import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import SharedConstants from '../sharedConstants.js';
import Theme, { mountainRamp, softShadow } from '../theme';
import { Mountain } from '../dataVizzScreen/landscape/landscape';
import Icon from '../ui/icon';
import { questionTypes, typeName } from '../ui/questionTypes';
import { hasValidLimits } from './questionDraft';

const TYPES = SharedConstants.questionTypes;
const EXAMPLES = {
  [TYPES.QUESTION_TYPE_YES_NO]: ['did i remember my dream?', 'did i drink alcohol?', 'have i talked to a friend?'],
  [TYPES.QUESTION_TYPE_NUMBER]: ['how many coffees today?', 'how many hours was i outside?', 'how many hours did i sleep?'],
  [TYPES.QUESTION_TYPE_INTENSITY]: ['how tense did i feel?', 'how happy did i feel?', 'how easy was it to sleep?'],
  [TYPES.QUESTION_TYPE_COLOUR]: ['what\'s the colour of the sky?', 'colour of my mood', 'what\'s the colour of the day?'],
  [TYPES.QUESTION_TYPE_NOTE]: ['thoughts', 'gratitude', 'dreams'],
};

/*
* The text, the kind of answer and the colour of a question. "draft" comes from createDraft().
* The type of an existing question can't be changed: its answers would lose their meaning.
*/
const QuestionForm = ({ draft, onChange, lockType }) => {
  const [example] = useState(Math.floor(Math.random() * 3));
  const change = (values) => onChange({ ...draft, ...values });
  const types = lockType ? questionTypes.filter((t) => t.type == draft.type) : questionTypes;

  return (
    <View style={styles.form}>
      <TextInput
        style={styles.input}
        value={draft.text}
        onChangeText={(text) => change({ text })}
        placeholder={EXAMPLES[draft.type][example]}
        placeholderTextColor="#a8979b"
        selectionColor={draft.colour}
        accessibilityLabel="question"
        multiline={true}
        submitBehavior="blurAndSubmit"
        returnKeyType="done"
      />

      <View style={styles.card}>
        <View style={styles.types}>
          {types.map(({ type, icon }) => {
            const isSelected = type == draft.type;
            return (
              <TouchableOpacity key={type} style={[styles.type, isSelected && { backgroundColor: draft.colour }]}
                onPress={() => change({ type })} disabled={lockType} activeOpacity={0.6}
                accessibilityRole="radio" accessibilityLabel={typeName(type)} accessibilityState={{ checked: isSelected }}>
                <Icon name={icon} colour={isSelected ? '#fff' : Theme.inkSoft} weight={isSelected ? 2 : 1.7} />
              </TouchableOpacity>
            );
          })}
        </View>
        <Preview draft={draft} change={change} />
      </View>

      <View style={styles.colours}>
        {SharedConstants.coloursSet.map((colour, i) => {
          const isSelected = colour === draft.colour;
          return (
            <TouchableOpacity key={colour} style={styles.colour} onPress={() => change({ colour })} activeOpacity={0.6}
              accessibilityRole="radio" accessibilityLabel={`colour ${i + 1}`} accessibilityState={{ checked: isSelected }}>
              <View style={[styles.colourRing, isSelected && { borderColor: colour }]}>
                <View style={[styles.colourDot, { backgroundColor: colour }]} />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const PREVIEW_WIDTH = 280;
const PREVIEW_HEIGHT = 88;
// Our own colours, in the order of a rainbow.
const RAINBOW = [7, 3, 5, 1, 6, 0, 2, 9].map((i) => SharedConstants.coloursSet[i]);

/* Shows what an answer will look like, instead of describing it. */
const Preview = ({ draft, change }) => {
  switch (draft.type) {
    case TYPES.QUESTION_TYPE_YES_NO:
      return (
        <View style={[styles.preview, styles.row]}>
          <View style={[styles.choice, { backgroundColor: draft.colour }]}><Icon name="check" size={28} colour="#fff" /></View>
          <View style={styles.choice}><Icon name="close" size={28} colour={Theme.inkSoft} /></View>
        </View>
      );
    case TYPES.QUESTION_TYPE_NUMBER:
      return <Limits limits={draft.number} colour={draft.colour} isValid={hasValidLimits(draft)} numeric={true}
        onChange={(number) => change({ number })} />;
    case TYPES.QUESTION_TYPE_INTENSITY:
      return <Limits limits={draft.intensity} colour={draft.colour} isValid={true} hints={['very low', 'very high']}
        onChange={(intensity) => change({ intensity })} />;
    case TYPES.QUESTION_TYPE_COLOUR:
      return (
        <View style={styles.preview}>
          <Svg width="100%" height={PREVIEW_HEIGHT} viewBox={`0 0 ${PREVIEW_WIDTH} ${PREVIEW_HEIGHT}`} preserveAspectRatio="none">
            <Mountain id="rainbow" base={PREVIEW_HEIGHT}
              points={[[0, 86], [40, 62], [74, 30], [104, 42], [134, 48], [176, 10], [212, 40], [244, 62], [280, 86]]}
              stops={RAINBOW.map((colour, i) => ({ offset: i / (RAINBOW.length - 1), colour }))} />
          </Svg>
        </View>
      );
    default:
      return (
        <View style={[styles.preview, styles.lines]}>
          {[1, 0.92, 0.6].map((ratio) => <View key={ratio} style={[styles.line, { width: `${ratio * 100}%` }]} />)}
        </View>
      );
  }
};

/* A slope going from the lowest to the highest answer, which are both editable at its ends. */
const Limits = ({ limits, colour, isValid, numeric, hints = ['', ''], onChange }) => {
  const [ridge, foot] = mountainRamp(colour);
  const field = (key, hint, label) => (
    <LimitField
      value={limits[key]} onChangeText={(text) => onChange({ ...limits, [key]: text })}
      numeric={numeric} hint={hint} label={label} colour={colour} isValid={isValid} isRight={key === 'max'}
    />
  );
  return (
    <View style={styles.limits}>
      <Svg width="100%" height={48} viewBox="0 0 280 48" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="slope" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={ridge} />
            <Stop offset="1" stopColor={foot} />
          </LinearGradient>
        </Defs>
        <Path d="M0,45C70,43 110,34 160,24C200,16 240,6 280,2V48H0Z" fill="url(#slope)" />
      </Svg>
      <View style={styles.limitFields}>
        {field('min', hints[0], 'lowest answer')}
        {field('max', hints[1], 'highest answer')}
      </View>
    </View>
  );
};

/* A small pill to type in: a number, or a few words. */
const LimitField = ({ value, onChangeText, numeric, hint, label, colour, isValid, isRight }) => {
  const [isFocused, setIsFocused] = useState(false);
  const numberWidth = Math.max(64, 40 + 12 * value.length); // an input doesn't reliably grow with its text.
  return (
    <TextInput
      style={[styles.limit, numeric ? [styles.limitNumber, { width: numberWidth }] : styles.limitWords, !numeric && isRight && styles.limitRight,
        isFocused && { borderColor: colour }, !isValid && styles.limitWrong]}
      value={value} onChangeText={onChangeText} selectTextOnFocus={numeric}
      onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)}
      placeholder={hint} placeholderTextColor="#a8979b" selectionColor={colour}
      keyboardType={numeric ? 'numbers-and-punctuation' : 'default'} returnKeyType="done"
      maxLength={numeric ? 6 : 24} accessibilityLabel={label}
    />
  );
};

const styles = StyleSheet.create({
  form: {
    gap: 24,
  },
  input: {
    minHeight: 56,
    paddingHorizontal: Theme.gutter,
    paddingVertical: 12,
    fontFamily: Theme.fontMedium,
    fontSize: 24,
    lineHeight: 32,
    color: Theme.ink,
    textAlignVertical: 'center',
  },
  card: {
    marginHorizontal: Theme.gutter,
    padding: 20,
    gap: 24,
    borderRadius: Theme.radius,
    backgroundColor: Theme.card,
    ...softShadow,
  },
  types: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  type: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    height: PREVIEW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 20,
  },
  choice: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.mist,
  },
  lines: {
    alignItems: 'flex-start',
    gap: 20,
  },
  line: {
    height: 2,
    borderRadius: 1,
    backgroundColor: Theme.line,
  },
  limits: {
    gap: 12,
  },
  limitFields: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  limit: {
    height: Theme.touch,
    paddingHorizontal: 16,
    paddingVertical: 0,
    borderRadius: Theme.touch / 2,
    borderWidth: 1,
    borderColor: Theme.line,
    backgroundColor: Theme.mist,
    fontFamily: Theme.fontBold,
    fontSize: 16,
    color: Theme.ink,
  },
  limitNumber: {
    textAlign: 'center',
  },
  limitWords: {
    flex: 1,
  },
  limitRight: {
    textAlign: 'right',
  },
  limitWrong: {
    borderColor: Theme.danger,
    color: Theme.danger,
  },
  colours: {
    marginHorizontal: Theme.gutter,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  colour: {
    width: '20%',
    alignItems: 'center',
  },
  colourRing: {
    width: 48,
    height: 48,
    padding: 4,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colourDot: {
    flex: 1,
    borderRadius: 18,
  },
});

export default QuestionForm;
