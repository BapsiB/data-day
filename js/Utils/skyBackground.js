import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../theme';

/*
* The page behind every screen: the pink of the sky fades away below the header.
*/
const SkyBackground = ({ children }) => (
  <View style={styles.container}>
    <LinearGradient colors={[Theme.sky, Theme.mist]} locations={[0, 0.45]} style={StyleSheet.absoluteFill} />
    {children}
  </View>
);

/* To be given to a navigator, for all of its screens. */
export const skyLayout = ({ children }) => <SkyBackground>{children}</SkyBackground>;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.mist,
  },
});

export default SkyBackground;
