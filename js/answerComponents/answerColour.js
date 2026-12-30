import React, { useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import ColorPicker from 'react-native-wheel-color-picker'
import DataManager from '../dataManager.tsx';
import ClearAnswer from './clearAnswer';

const NEUTRAL = ['#ffffff', '#fffffe'];

/*
* A colour picked on a wheel, which stays pale until then.
*/
const AnswerColour = ({ question, date, callback }) => {
  const window = useWindowDimensions();
  const size = Math.min(300, window.width - 80, window.height - 460);
  const [answer, setAnswer] = useState(DataManager.getAnswerForQuestion(question.id, date) ?? null);
  // The wheel moves its thumb each time it receives a new colour: it only gets the first one, or a neutral one after a reset.
  const [wheelColour, setWheelColour] = useState(answer ?? NEUTRAL[0]);
  // The wheel also announces the colours it receives. These are no answers.
  const isTouched = useRef(false);

  function save(colour) {
    if (!isTouched.current) {
      return;
    }
    DataManager.setData(question.id, date, colour);
    setAnswer(colour);
    callback();
  }

  function clear() {
    isTouched.current = false;
    setAnswer(null);
    setWheelColour(wheelColour === NEUTRAL[0] ? NEUTRAL[1] : NEUTRAL[0]);
  }

  return (
    <>
      <View style={{ width: size, height: size + 72, opacity: answer === null ? 0.5 : 1 }} onTouchStart={() => { isTouched.current = true; }}>
        <ColorPicker
          color={wheelColour}
          swatches={false}
          onColorChangeComplete={save}
          thumbSize={36}
          sliderSize={28}
          gapSize={28}
          noSnap={true}
          row={false}
        />
      </View>
      <ClearAnswer question={question} date={date} visible={answer !== null} onClear={clear} />
    </>
  );
};

export default AnswerColour;
