import SharedConstants from '../../sharedConstants.js';
import Utils from '../../utils.js';
import { toPoints } from './geometry';

const TYPES = SharedConstants.questionTypes;

export const isColourQuestion = (question) => question.type == TYPES.QUESTION_TYPE_COLOUR;
export const isYesNoQuestion = (question) => question.type == TYPES.QUESTION_TYPE_YES_NO;
export const isIntensityQuestion = (question) => question.type == TYPES.QUESTION_TYPE_INTENSITY;

/* How light a colour is, from 0 to 1. It is the height of the mountains made of colours. */
export const lightness = (hex) => Utils.hexToHSL(hex).l / 100;

/*
* The answers as [{day, value, source}], "source" being the original answer (the colour, for a question about colours).
*/
export function getPoints(question, data) {
  return toPoints(data, isColourQuestion(question) ? (d) => lightness(d.value) : undefined);
}

/* Limits of the vertical axis, widened when an answer is outside of the limits of the question. */
export function getLimits(question, points) {
  const values = points.map((p) => p.value);
  const min = Math.min(+question.getMin() || 0, ...values);
  const max = Math.max(+question.getMax() || 0, ...values);
  return { min, max: max > min ? max : min + 1 };
}

export function getAnswerLabel(question, value) {
  if (isColourQuestion(question)) {
    return '';
  }
  const text = SharedConstants.getAnswerText(value, question);
  if (text === undefined || text === null) { // intensity without a text for its limits.
    return value < 50 ? 'very low' : 'very high';
  }
  return String(text);
}

export function shorten(text, length) {
  return text.length > length ? text.slice(0, length - 1).trimEnd() + '…' : text;
}
