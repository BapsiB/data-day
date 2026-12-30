/**
 * @format
 */

import React from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import renderer, { act } from 'react-test-renderer';
import App from '../App';
import DataManager from '../js/dataManager';
import HeaderDate from '../js/headerDate';

const QUESTION = 'did i go outside?';

// Lets promises, effects and short animations settle.
const settle = (ms = 100) =>
  act(async () => {
    await new Promise(resolve => setTimeout(resolve, ms));
  });

const waitFor = async condition => {
  for (let i = 0; i < 40 && !condition(); i++) {
    await settle();
  }
  expect(condition()).toBeTruthy();
};

const textOf = node =>
  node.children
    .map(child => (typeof child === 'string' ? child : textOf(child)))
    .join('');

const findTexts = (tree, text) =>
  tree.root.findAll(node => node.type === Text && textOf(node) === text);

// Most buttons only have an icon: they are found by what a screen reader says.
const findButton = (tree, label) =>
  tree.root.findAll(node => node.props.onPress && node.props.accessibilityLabel === label).pop();

const press = async (tree, label) => {
  const node = findButton(tree, label);
  await act(async () => node.props.onPress());
  await settle();
};

jest.setTimeout(30000);

let tree;

beforeEach(async () => {
  await AsyncStorage.multiSet([
    ['@appstate', JSON.stringify({ initialised: true, introVersion: 1 })],
    [
      '@questions',
      JSON.stringify([
        { id: '1', text: QUESTION, type: 0, options: {}, colour: '#89CFF0' },
      ]),
    ],
  ]);
  // It already loaded (empty) storage when it was imported.
  DataManager.init();
  await act(async () => {
    tree = renderer.create(<App />);
  });
  await waitFor(() => findTexts(tree, QUESTION).length > 0);
});

afterEach(async () => {
  await act(async () => tree.unmount());
});

it('shows the saved questions on the home screen', () => {
  expect(findTexts(tree, QUESTION)).toHaveLength(1);
});

it('shows a new answer after coming back to the home screen', async () => {
  expect(findTexts(tree, 'yes')).toHaveLength(0);

  await press(tree, QUESTION + ' not answered');
  await press(tree, 'yes');
  expect(DataManager.getAnswerForQuestion('1', HeaderDate.getDate())).toBe(1);

  await press(tree, 'back');
  await waitFor(() => findTexts(tree, 'yes').length > 0);

  // and once it is removed.
  await press(tree, QUESTION + ' yes');
  await press(tree, 'remove the answer');
  expect(DataManager.getAnswerForQuestion('1', HeaderDate.getDate())).toBeNull();
  await press(tree, 'back');
  await waitFor(() => findTexts(tree, 'yes').length === 0);
});
