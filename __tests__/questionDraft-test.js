import SharedConstants from '../js/sharedConstants';
import { createDraft, isComplete } from '../js/questionEditor/questionDraft';

const TYPES = SharedConstants.questionTypes;
const coffee = { text: 'coffees?', type: TYPES.QUESTION_TYPE_NUMBER, options: { min: 0, max: '8' }, getColour: () => '#fba24f' };

describe('question draft', () => {
  it('starts from the limits of an existing question', () => {
    expect(createDraft(coffee).number).toEqual({ min: '0', max: '8' });
    expect(createDraft(coffee).colour).toBe('#fba24f');
  });

  it('is complete with a text and limits in the right order', () => {
    const draft = createDraft(coffee);
    expect(isComplete(draft)).toBe(true);
    expect(isComplete({ ...draft, text: ' ' })).toBe(false);
    expect(isComplete({ ...draft, number: { min: '8', max: '2' } })).toBe(false);
    expect(isComplete({ ...draft, number: { min: '', max: '2' } })).toBe(false);
    expect(isComplete({ ...draft, type: TYPES.QUESTION_TYPE_YES_NO, number: { min: '', max: '' } })).toBe(true);
  });
});
