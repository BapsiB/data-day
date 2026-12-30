import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Theme from '../theme';
import Icon from './icon';

/*
* A small card over the darkened screen. A tap outside of it calls onClose.
*/
const Dialog = ({ visible = true, icon, danger, title, message, onClose, children }) => (
  <Modal animationType="fade" transparent={true} visible={visible} onRequestClose={onClose} statusBarTranslucent={true}>
    <View style={styles.screen}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="close" />
      <View style={styles.card} accessibilityViewIsModal={true}>
        {icon && <View style={[styles.icon, danger && styles.iconDanger]}>
          <Icon name={icon} size={26} colour={danger ? Theme.danger : Theme.ink} />
        </View>}
        {title && <Text style={styles.title}>{title}</Text>}
        {message && <Text style={styles.message}>{message}</Text>}
        {children}
      </View>
    </View>
  </Modal>
);

/* The buttons at the bottom of a dialog, sharing its width. */
export const DialogActions = ({ children }) => (
  <View style={styles.actions}>
    {React.Children.map(children, (child) => <View style={styles.action}>{child}</View>)}
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: 32,
    backgroundColor: 'rgba(65, 50, 60, 0.4)',
  },
  card: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 28,
    backgroundColor: Theme.card,
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.sky,
  },
  iconDanger: {
    backgroundColor: '#f6e0df',
  },
  title: {
    fontFamily: Theme.fontBold,
    fontSize: 18,
    lineHeight: 24,
    color: Theme.ink,
    textAlign: 'center',
  },
  message: {
    marginTop: 8,
    fontFamily: Theme.fontMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Theme.inkSoft,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  action: {
    flex: 1,
  },
});

export default Dialog;
