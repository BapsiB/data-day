module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: [
    './node_modules/react-native-gesture-handler/jestSetup.js',
    './jest.setup.js',
  ],
  transform: {
    // The preset leaves out .jsx files and icon fonts.
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
    '^.+\\.ttf$':
      './node_modules/@react-native/jest-preset/jest/assetFileTransformer.js',
  },
  // These packages ship untranspiled code, so Babel has to process them too.
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation|@dr\\.pogodin|victory|@ptomasroos|use-latest-callback)[^/]*/)',
  ],
};
