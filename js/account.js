import React, { useState } from 'react';
import { Alert, StyleSheet, TextInput, View } from 'react-native';
import axios from 'axios';
import sharedConstants from './sharedConstants';
import Theme from './theme';
import { Button } from './ui/buttons';
import Icon from './ui/icon';
import { listStyles, RowGroup } from './ui/rows';

const Account = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      const response = await axios.post(sharedConstants.apiRoot + '/login', {
        username,
        password,
      });
      // Handle success by navigating or saving the token
      // Example: navigation.navigate('Home');
      Alert.alert(response.data, "You are now logged in.");
    } catch (error) {
      Alert.alert("Login Failed", "Check your credentials.");
    }
  };

  const testLogin = async () => {
    try {
      const response = await axios.get(sharedConstants.apiRoot + '/test');
      // Handle success by navigating or saving the token
      // Example: navigation.navigate('Home');
      Alert.alert(response.data, "You are now logged in.");
    } catch (error) {
      Alert.alert("Login Failed", "Check your credentials.");
    }
  };

  return (
    <View style={listStyles.page}>
      <RowGroup>
        <Field icon="user" label="Username" value={username} onChangeText={setUsername} />
        <Field icon="lock" label="Password" value={password} onChangeText={setPassword} secureTextEntry={true} />
      </RowGroup>
      <Button text="Log in" onPress={handleLogin} />
      <Button text="Test" kind="quiet" onPress={testLogin} />
    </View>
  );
};

const Field = ({ icon, label, ...props }) => (
  <View style={styles.field}>
    <Icon name={icon} size={22} colour={Theme.inkSoft} />
    <TextInput style={styles.input} placeholder={label} placeholderTextColor={Theme.inkSoft} accessibilityLabel={label}
      autoCapitalize="none" autoCorrect={false} selectionColor={Theme.gold} {...props} />
  </View>
);

const styles = StyleSheet.create({
  field: {
    height: 60,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    fontFamily: Theme.fontMedium,
    fontSize: 15,
    color: Theme.ink,
  },
});

export default Account;
