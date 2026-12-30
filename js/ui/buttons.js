import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Theme from '../theme';
import Icon from './icon';

/*
* A round button with only an icon. "label" is read by screen readers.
*/
export const IconButton = ({ name, label, onPress, disabled, colour = Theme.ink, size = 24, solid, style }) => (
  <TouchableOpacity
    style={[styles.icon, solid && styles.solid, disabled && (solid ? styles.solidDisabled : styles.disabled), style]}
    onPress={onPress} disabled={disabled} activeOpacity={0.5}
    accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }}
  >
    <Icon name={name} size={size} colour={solid ? '#fff' : colour} />
  </TouchableOpacity>
);

const KINDS = {
  primary: { background: Theme.ink, text: '#fff' },
  quiet: { background: Theme.sky, text: Theme.ink },
  danger: { background: Theme.danger, text: '#fff' },
};

/**
 * A button which needs a word.
 * @param {{ text: string, icon?: string, onPress: () => void, disabled?: boolean, kind?: string, style?: any }} props
 */
export const Button = ({ text, icon, onPress, disabled, kind = 'primary', style }) => (
  <TouchableOpacity
    style={[styles.button, { backgroundColor: KINDS[kind].background }, disabled && styles.solidDisabled, style]}
    onPress={onPress} disabled={disabled} activeOpacity={0.7}
    accessibilityRole="button" accessibilityState={{ disabled: !!disabled }}
  >
    {icon && <Icon name={icon} size={20} colour={KINDS[kind].text} />}
    <Text style={[styles.text, { color: KINDS[kind].text }]}>{text}</Text>
  </TouchableOpacity>
);

/*
* A few choices next to each other. An option has a "label", and an "icon" to show instead of it.
*/
export const Segments = ({ options, selected, onChange, style }) => (
  <View style={[styles.segments, style]}>
    {options.map((option, i) => (
      <TouchableOpacity key={option.label} style={[styles.segment, i === selected && styles.segmentSelected]}
        onPress={() => onChange(i)} activeOpacity={0.6}
        accessibilityRole="tab" accessibilityLabel={option.name || option.label} accessibilityState={{ selected: i === selected }}>
        {option.icon
          ? <Icon name={option.icon} size={22} colour={i === selected ? Theme.ink : Theme.inkFaint} />
          : <Text style={[styles.segmentText, i === selected && styles.segmentTextSelected]}>{option.label}</Text>}
      </TouchableOpacity>
    ))}
  </View>
);

const styles = StyleSheet.create({
  icon: {
    width: Theme.touch,
    height: Theme.touch,
    borderRadius: Theme.touch / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solid: {
    backgroundColor: Theme.ink,
  },
  solidDisabled: {
    backgroundColor: Theme.line,
  },
  disabled: {
    opacity: 0.25,
  },
  button: {
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    fontFamily: Theme.fontBold,
    fontSize: 15,
  },
  segments: {
    flexDirection: 'row',
    height: Theme.touch,
    padding: 4,
    borderRadius: Theme.touch / 2,
    backgroundColor: 'rgba(150, 105, 90, 0.1)',
  },
  segment: {
    flex: 1,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentSelected: {
    backgroundColor: Theme.card,
  },
  segmentText: {
    fontFamily: Theme.fontMedium,
    fontSize: 13,
    color: Theme.inkSoft,
  },
  segmentTextSelected: {
    fontFamily: Theme.fontBold,
    color: Theme.ink,
  },
});
