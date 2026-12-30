import React from 'react';
import { ScrollView } from 'react-native';
import { listStyles, Row, RowGroup } from './ui/rows';

const SettingsScreen = ({ navigation }) => {
  const row = (icon, text, destination) => <Row icon={icon} text={text} onPress={() => navigation.navigate(destination)} opens={true} />;

  return (
    <ScrollView contentContainerStyle={listStyles.page}>
      <RowGroup>
        {row('user', 'Account', 'Account')}
        {row('bell', 'Notifications', 'Backup')}
      </RowGroup>
      <RowGroup>
        {row('upload', 'Backup', 'Backup')}
        {row('download', 'Restore', 'Restore')}
      </RowGroup>
      <RowGroup>
        {row('code', 'Debug', 'Debug')}
      </RowGroup>
    </ScrollView>
  );
};

export default SettingsScreen;
