import React from 'react';
import { View } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import Utils from './utils.js'
import MeasuresScreen from './questionsScreens/measuresScreen.js'
import NotesScreen from './questionsScreens/notesScreen.js'
import { skyLayout } from './Utils/skyBackground';

const StackIn = createStackNavigator();

/*
* The home screen, showing the questions as a list.
*/
const QuestionsListView = () => (
  <View style={{ flex: 1 }}>
    <StackIn.Navigator screenOptions={Utils.horizontalScreenAnimation} screenLayout={skyLayout}>
      <StackIn.Screen name="Measures" component={MeasuresScreen} options={{ headerShown: false }} />
      <StackIn.Screen name="Notes" component={NotesScreen} options={{ headerShown: false }} />
    </StackIn.Navigator>
  </View>
);

export default QuestionsListView;
