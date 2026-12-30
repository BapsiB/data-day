import DataManager from '../dataManager.tsx';
import SharedConstants from '../sharedConstants.js';

const TYPES = SharedConstants.questionTypes;

function getRandomColour() {
  return SharedConstants.coloursSet[Math.floor(Math.random() * SharedConstants.coloursSet.length)];
}

const asText = (value, fallback) => (value === undefined || value === null) ? fallback : String(value);

/*
* What is being typed about a question, new or not. The limits of each type are kept when the type changes.
*/
export function createDraft(question, type = TYPES.QUESTION_TYPE_YES_NO) {
  const options = question?.options || {};
  const isNumber = question?.type == TYPES.QUESTION_TYPE_NUMBER;
  const isIntensity = question?.type == TYPES.QUESTION_TYPE_INTENSITY;
  return {
    text: question ? question.text : '',
    type: question ? question.type : type,
    colour: question ? question.getColour() : getRandomColour(),
    number: { min: asText(isNumber ? options.min : null, '0'), max: asText(isNumber ? options.max : null, '10') },
    intensity: { min: asText(isIntensity ? options.min : null, ''), max: asText(isIntensity ? options.max : null, '') },
  };
}

/* A quantity needs two different numbers, in the right order. */
export function hasValidLimits({ type, number }) {
  if (type != TYPES.QUESTION_TYPE_NUMBER) {
    return true;
  }
  const isNumber = (text) => text.trim() !== '' && Number.isFinite(Number(text));
  return isNumber(number.min) && isNumber(number.max) && Number(number.max) > Number(number.min);
}

export const isComplete = (draft) => draft.text.trim().length > 0 && hasValidLimits(draft);

function getOptions({ type, number, intensity }) {
  switch (type) {
    case TYPES.QUESTION_TYPE_NUMBER:
      return { ...number };
    case TYPES.QUESTION_TYPE_INTENSITY:
      return { ...intensity };
    default:
      return {};
  }
}

export function saveDraft(draft, question) {
  if (question) {
    DataManager.updateQuestion(question.id, draft.text, draft.type, getOptions(draft), draft.colour);
  } else {
    DataManager.addQuestion(draft.text, draft.type, getOptions(draft), draft.colour);
  }
}
