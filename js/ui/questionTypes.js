import SharedConstants from '../sharedConstants.js';

const TYPES = SharedConstants.questionTypes;

/* The kinds of questions, in the order they are offered. */
export const questionTypes = [
  { type: TYPES.QUESTION_TYPE_YES_NO, icon: 'yesNo' },
  { type: TYPES.QUESTION_TYPE_NUMBER, icon: 'number' },
  { type: TYPES.QUESTION_TYPE_INTENSITY, icon: 'intensity' },
  { type: TYPES.QUESTION_TYPE_COLOUR, icon: 'colour' },
  { type: TYPES.QUESTION_TYPE_NOTE, icon: 'note' },
];

export const typeIcon = (type) => questionTypes.find((t) => t.type == type)?.icon;
export const typeName = (type) => SharedConstants.getQuestionTypeText(type);
