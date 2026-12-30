import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import Share from 'react-native-share';
import { DocumentDirectoryPath, writeFile } from '@dr.pogodin/react-native-fs';
import { jsonToCSV } from 'react-native-csv'
import DataManager from './dataManager.tsx';
import Theme, { softShadow } from './theme';
import { Button } from './ui/buttons';
import Dialog, { DialogActions } from './ui/dialog';
import Icon from './ui/icon';
import { listStyles, Row, RowGroup } from './ui/rows';

function shareTextAsFile(fileName, text) {
  const path = DocumentDirectoryPath + '/' + fileName;
  writeFile(path, text, 'utf8').then(() => {
    // It also fails when the user closes the share sheet: there is nothing to tell.
    Share.open({ url: 'file://' + path, title: 'Backup Data' }).catch(() => {});
  });
}

const shareBackup = () => {
  DataManager.getAllDataStrorageAsString().then((text) => shareTextAsFile('backup.json', text));
};

const shareCSV = () => {
  shareTextAsFile('data.csv', jsonToCSV(JSON.stringify(DataManager.getQuestionsDataLinear())));
};

const BackupView = () => (
  <View style={listStyles.page}>
    <RowGroup>
      <Row icon="upload" text="Backup" onPress={shareBackup} />
      <Row icon="table" text="Spreadsheet (.csv)" onPress={shareCSV} />
    </RowGroup>
  </View>
);

function parseBackup(text) {
  try {
    const content = JSON.parse(text);
    return content.length ? content : null;
  }
  catch (error) {
    Alert.alert('not the right format.');
    return null;
  }
}

/* What is inside of a backup. */
function countContent(backup) {
  let days = 0;
  let questions = 0;
  for (const [key, value] of backup) {
    if (key.includes('@DataDay:')) {
      days++;
    }
    else if (key === '@questions') {
      questions = JSON.parse(value)?.length || 0;
    }
  }
  return { days, questions };
}

const RestoreView = () => {
  const [backup, setBackup] = useState(null);
  const [isAsking, setIsAsking] = useState(false);
  const close = () => setIsAsking(false);

  const changeText = (text) => setBackup(text.length ? parseBackup(text) : null);

  const restore = () => {
    DataManager.restore(backup);
    close();
  };

  return (
    <View style={[listStyles.page, styles.page]}>
      <TextInput
        style={styles.input}
        onChangeText={changeText}
        placeholder="Paste your backup here"
        placeholderTextColor={Theme.inkSoft}
        selectionColor={Theme.gold}
        multiline={true}
      />
      <Button text="Restore" icon="download" disabled={!backup} onPress={() => setIsAsking(true)} />
      {isAsking && (
        <Dialog icon="download" danger={true} title="Replace all your data?" message="Your current data will be lost." onClose={close}>
          <Content {...countContent(backup)} />
          <DialogActions>
            <Button text="Cancel" kind="quiet" onPress={close} />
            <Button text="Replace" kind="danger" onPress={restore} />
          </DialogActions>
        </Dialog>
      )}
    </View>
  );
};

const Content = ({ questions, days }) => (
  <View style={styles.content}>
    <Count icon="journal" value={questions} name="questions" />
    <Count icon="mountain" value={days} name="days" />
  </View>
);

const Count = ({ icon, value, name }) => (
  <View style={styles.count}>
    <Icon name={icon} size={20} colour={Theme.inkSoft} />
    <Text style={styles.countText}>{value} {name}</Text>
  </View>
);

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  input: {
    height: 280,
    padding: 20,
    paddingTop: 20,
    borderRadius: Theme.radius,
    backgroundColor: Theme.card,
    textAlignVertical: 'top',
    fontFamily: Theme.font,
    fontSize: 14,
    lineHeight: 22,
    color: Theme.ink,
    ...softShadow,
  },
  content: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 20,
  },
  count: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countText: {
    fontFamily: Theme.fontBold,
    fontSize: 14,
    color: Theme.ink,
  },
});

export default { backup: shareBackup, backupView: BackupView, restoreView: RestoreView };
