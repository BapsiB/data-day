/**
 * Opens every screen with one question of each type, to be sure that none of them breaks.
 * @format
 */

import React from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import renderer, { act } from 'react-test-renderer';
import App from '../App';
import AppState from '../js/appState';
import DataManager from '../js/dataManager';
import SharedConstants from '../js/sharedConstants';
import { addDays, isoDay } from '../js/Utils/dates';
import { navigationRef } from '../js/Utils/NavigationService';

const TYPES = SharedConstants.questionTypes;
const QUESTIONS = [
  { id: '1', text: 'yes or no', type: TYPES.QUESTION_TYPE_YES_NO, options: {}, colour: '#89CFF0', answers: [0, 1] },
  { id: '2', text: 'a number', type: TYPES.QUESTION_TYPE_NUMBER, options: { min: 0, max: 12 }, colour: '#f28066', answers: [3, 8] },
  { id: '3', text: 'an intensity', type: TYPES.QUESTION_TYPE_INTENSITY, options: {}, colour: '#8cc4a4', answers: [20, 90] },
  { id: '4', text: 'a colour', type: TYPES.QUESTION_TYPE_COLOUR, options: {}, colour: '#8a6480', answers: ['#ffd98f', '#224466'] },
  { id: '5', text: 'a note', type: TYPES.QUESTION_TYPE_NOTE, options: {}, colour: '#425a70', answers: ['good', 'bad'] },
];

const settle = (ms = 100) =>
  act(async () => {
    await new Promise(resolve => setTimeout(resolve, ms));
  });

const waitFor = async condition => {
  for (let i = 0; i < 40 && !condition(); i++) {
    await settle(50);
  }
  expect(condition()).toBeTruthy();
};

const textOf = node => node.children.map(child => (typeof child === 'string' ? child : textOf(child))).join('');
const hasText = text => tree.root.findAll(node => node.type === Text && textOf(node) === text).length > 0;
const findButton = label =>
  tree.root.findAll(node => node.props.onPress && node.props.accessibilityLabel === label).pop();
const press = async label => {
  const button = findButton(label);
  if (!button) {
    throw new Error(`no button "${label}"`);
  }
  await act(async () => button.props.onPress());
  await settle(150);
};
const open = async (...route) => {
  await act(async () => navigationRef.current.navigate(...route));
  await settle(150);
};

// Notes are kept apart.
const countQuestions = () => DataManager.getQuestions().length + DataManager.getNotes().length;

jest.setTimeout(30000);

let tree;

beforeEach(async () => {
  const days = Array.from({ length: 40 }, (_, i) => [
    '@DataDay:' + isoDay(addDays(new Date(), -i)).replace(/-/g, ''),
    JSON.stringify(QUESTIONS.map(q => ({ id: q.id, v: q.answers[i % 2] }))),
  ]);
  await AsyncStorage.clear();
  await AsyncStorage.multiSet([
    ['@appstate', JSON.stringify({ initialised: true, introVersion: 1 })],
    ['@questions', JSON.stringify(QUESTIONS.map(({ answers, ...question }) => question))],
    ...days,
  ]);
  DataManager.init();
  await act(async () => {
    tree = renderer.create(<App />);
  });
  await waitFor(() => hasText('a number'));
});

afterEach(async () => {
  await act(async () => tree.unmount());
});

it.each(QUESTIONS.slice(0, 4))('shows the charts of $text', async ({ id, text }) => {
  await open('Journal', { screen: id + 'vizz', params: { questionId: id } });
  expect(hasText(text)).toBe(true);
  await press('earlier');
  await press('later');
});

it.each(QUESTIONS)('edits $text', async ({ text }) => {
  await press('edit the questions');
  const card = tree.root.findAll(node => node.props.onPress && String(node.props.accessibilityLabel).startsWith(`edit ${text},`)).pop();
  await act(async () => card.props.onPress());
  await settle(150);

  const field = tree.root.findAll(node => node.props.accessibilityLabel === 'question' && node.props.onChangeText).pop();
  expect(field.props.value).toBe(text);

  // Asks before deleting.
  await press('delete the question');
  expect(countQuestions()).toBe(QUESTIONS.length);
  await press('close');
  await press('save');
  expect(countQuestions()).toBe(QUESTIONS.length);
});

it('keeps the order of the questions after a restart', async () => {
  const ids = () => DataManager.getQuestions().map(q => q.id);
  await press('edit the questions');
  const list = tree.root.findAll(node => node.props.onDragEnd)[0];
  const [first, ...others] = list.props.data;
  await act(async () => list.props.onDragEnd({ data: [...others, first] }));
  expect(ids()).toEqual(['2', '3', '4', '1']);

  DataManager.init();
  await settle();
  expect(ids()).toEqual(['2', '3', '4', '1']);
  expect(countQuestions()).toBe(QUESTIONS.length);
});

it('opens the overview and the AI screen', async () => {
  await open('Analyse');
  expect(hasText('a number')).toBe(true);
  await press('AI Analytics');
  expect(findButton('send').props.disabled).toBe(true);
});

it.each(['Settings', 'Account', 'Backup', 'Restore', 'Debug'])('opens %s', async screen => {
  await open('SettingsTab', { screen });
  expect(navigationRef.current.getCurrentRoute().name).toBe(screen);
});

it('asks before erasing everything', async () => {
  await open('SettingsTab', { screen: 'Debug' });
  const row = tree.root.findAll(node => node.props.onPress && node.props.text === 'Erase all data').pop();
  await act(async () => row.props.onPress());
  expect(hasText('Erase all data?')).toBe(true);
  expect(countQuestions()).toBe(QUESTIONS.length);
});

it('goes through the intro', async () => {
  await act(async () => tree.unmount());
  AppState.resetIntro();
  await act(async () => {
    tree = renderer.create(<App />);
  });
  await settle(150);
  for (let i = 0; i < 3; i++) {
    await press('next');
    await settle(500);
  }
  expect(findButton('done').props.disabled).toBe(true);
  await press('suggest a question');
  expect(findButton('done').props.disabled).toBe(false);
  await press('skip');
  expect(findButton('skip')).toBeUndefined();
  expect(countQuestions()).toBe(QUESTIONS.length);
});
