import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

/*
* Fills the screen, and shrinks to stay above the keyboard.
* KeyboardAvoidingView needs to know how far it is from the top of the window, and replaces its own
* bottom padding: "style" goes on a view inside of it.
*/
const KeyboardSpace = ({ style, children }) => {
  const outer = useRef(null);
  const [top, setTop] = useState(0);
  const measure = () => outer.current?.measureInWindow((x, y) => setTop(y || 0));

  return (
    <View ref={outer} style={styles.fill} onLayout={measure}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={top}>
        <View style={[styles.fill, style]}>{children}</View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});

export default KeyboardSpace;
