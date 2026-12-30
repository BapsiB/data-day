import React from 'react';
import { StyleSheet, View } from 'react-native';
import DataManager from '../dataManager.tsx';
import Theme from '../theme';
import { IconButton } from '../ui/buttons';

/*
* Goes back to "no answer", drawn as everywhere else by an empty circle.
*/
const ClearAnswer = ({ question, date, visible, onClear }) => {
  const clear = () => {
    DataManager.removeData(question.id, date);
    onClear();
  };

  return (
    <View style={styles.container}>
      {visible && <IconButton name="empty" label="remove the answer" colour={Theme.inkSoft} onPress={clear} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: Theme.touch,
    marginTop: 16,
    alignItems: 'center',
  },
});

export default ClearAnswer;
