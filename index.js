/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

// React Native 0.89 removed InteractionManager, but react-native-draggable-flatlist 4.0.3
// still calls it after every drop. Remove this once the library no longer needs it.
Object.defineProperty(require('react-native'), 'InteractionManager', {
  configurable: true,
  value: {runAfterInteractions: task => setTimeout(task, 0)},
});

AppRegistry.registerComponent(appName, () => App);
