/* global jest */
// Stand-ins for libraries whose native half doesn't exist when running in Node.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-draggable-flatlist', () => require('react-native').FlatList);
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  writeFile: jest.fn(() => Promise.resolve()),
}));
jest.mock('react-native-share', () => ({ open: jest.fn(() => Promise.resolve()) }));
jest.mock('react-native-device-info', () => require('react-native-device-info/jest/react-native-device-info-mock'));
