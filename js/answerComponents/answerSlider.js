import React, { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import DataManager from '../dataManager.tsx';
import { getAnswerLabel, isIntensityQuestion } from '../dataVizzScreen/landscape/questionValues';
import Theme from '../theme';
import AnswerMountain from './answerMountain';
import ClearAnswer from './clearAnswer';

/*
* Component for both the quantity and the intensity type of questions.
*/
const AnswerSlider = ({ question, date, callback }) => {
  const width = useWindowDimensions().width - 2 * Theme.gutter;
  const saved = DataManager.getAnswerForQuestion(question.id, date);
  const [value, setValue] = useState(saved ?? null);

  const min = +question.getMin() || 0;
  const max = Math.max(min + 1, +question.getMax() || 0);
  const toValue = (ratio) => max - Math.round((1 - ratio) * (max - min));
  const { low, high } = isIntensityQuestion(question)
    ? { low: question.options?.min, high: question.options?.max }
    : { low: String(min), high: String(max) };

  function save(newValue) {
    setValue(newValue);
    DataManager.setData(question.id, date, newValue);
  }

  return (
    <>
      <AnswerMountain
        width={width} colour={question.getColour()} label={question.text}
        ratio={value === null ? null : Math.max(0, Math.min(1, (value - min) / (max - min)))}
        step={isIntensityQuestion(question) ? 0.1 : 1 / (max - min)}
        valueText={value === null ? '' : getAnswerLabel(question, value)}
        low={low} high={high}
        onChange={(ratio, isFinal) => isFinal ? save(toValue(ratio)) : setValue(toValue(ratio))}
        onCommit={(ratio) => { save(toValue(ratio)); callback(); }}
      />
      <ClearAnswer question={question} date={date} visible={value !== null} onClear={() => setValue(null)} />
    </>
  );
};

export default AnswerSlider;
