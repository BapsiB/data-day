import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Theme, { softShadow } from '../theme';
import Icon from './icon';

/* A card holding a few rows, with a line in between. */
export const RowGroup = ({ children }) => (
  <View style={styles.group}>
    {React.Children.toArray(children).map((child, i) => (
      <View key={i}>
        {i > 0 && <View style={styles.line} />}
        {child}
      </View>
    ))}
  </View>
);

/**
 * "opens": the row leads to another screen.
 * @param {{ icon: string, text: string, onPress: () => void, danger?: boolean, opens?: boolean }} props
 */
export const Row = ({ icon, text, onPress, danger, opens }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.5} accessibilityRole="button">
    <Icon name={icon} size={22} colour={danger ? Theme.danger : Theme.inkSoft} />
    <Text style={[styles.text, danger && styles.danger]}>{text}</Text>
    {opens && <Icon name="right" size={18} colour={Theme.inkFaint} weight={2} />}
  </TouchableOpacity>
);

/* A page of groups. */
export const listStyles = StyleSheet.create({
  page: {
    padding: Theme.gutter,
    gap: 20,
  },
});

const styles = StyleSheet.create({
  group: {
    borderRadius: Theme.radius,
    backgroundColor: Theme.card,
    ...softShadow,
  },
  row: {
    height: 60,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  line: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 58, // starts below the text.
    backgroundColor: Theme.line,
  },
  text: {
    flex: 1,
    fontFamily: Theme.fontMedium,
    fontSize: 15,
    color: Theme.ink,
  },
  danger: {
    color: Theme.danger,
  },
});
