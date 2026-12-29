import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../theme';

/*
* The pink sky turning into the lake, behind a screen.
*/
const SkyBackground = ({ children }) => (
  <View style={styles.container}>
    <LinearGradient colors={[Theme.sky, Theme.skyLow, '#d6cbc8', Theme.lake]} locations={[0, 0.35, 0.65, 1]} style={StyleSheet.absoluteFill} />
    {children}
  </View>
);

/* To be given to a navigator, for all of its screens. */
export const skyLayout = ({ children }) => <SkyBackground>{children}</SkyBackground>;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default SkyBackground;
