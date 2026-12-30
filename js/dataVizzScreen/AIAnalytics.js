import React from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Theme, { softShadow } from '../theme';
import { IconButton } from '../ui/buttons';
import KeyboardSpace from '../ui/keyboardSpace';
import Icon from '../ui/icon';
import SkyBackground from '../Utils/skyBackground';
import axios from 'axios';
import DataManager from '../dataManager.tsx';
import { jsonToCSV } from 'react-native-csv'
import EventSource from "react-native-sse";
import sharedConstants from "../sharedConstants.js";

const AIAnalyticScreen = () => {

  const [questionAI, setQuestionAI] = React.useState("");
  const [GPTresponse, setGPTResponse] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [areDataSent, setAreDataSent] = React.useState(false);

  const listenToAnswerStreaming = () => {
    console.log("go to listenToAnswerStreaming");
    const eventSource = new EventSource(sharedConstants.apiRoot + '/stream', {pollingInterval: 0});
    
eventSource.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  const parsedText = data.message.replace(/<br>/g, '\n').split(/<\/?b>/g); // Process bold tags and breaks
  setGPTResponse(GPTResponsePrev => {
    // This starts with the current state and builds on it, preserving previous messages
    const updatedGPTResponse = [...GPTResponsePrev];
    parsedText.forEach((part, i) => {
      const obj = i % 2 === 1 ? { text: part, style: styles.bold } : { text: part, style: styles.regular };
      updatedGPTResponse.push(obj);
    });
    return updatedGPTResponse;
  });
  setIsLoading(false);
});

    eventSource.addEventListener('error', (error) => {
      console.error('EventSource failed:', error);
      setIsLoading(false);
      eventSource.close();
    });

    return () => {
      eventSource.close();
    };
  };

  const initChatGpt = async (forceSendData) => {

    console.log("initChatGpt");
    if (areDataSent) {
      return;
    }

    try {
      setIsLoading(true); // Start loading
      const obj = DataManager.getQuestionsDataLinear();
      const objStr = JSON.stringify(obj);
      const text = (areDataSent && !forceSendData) ? "" : jsonToCSV(objStr);

      const response = await axios.post(sharedConstants.apiRoot + '/api', {
        jsonData: text
      });

      console.log("response");
      console.log(response);
      if (response.data == "Nodata") {
        setAreDataSent(false);
        return;
      }

      if (response.data.message == "ok") {
        setAreDataSent(true);
        setIsLoading(false); // Stop loading after the response is received
        return;
      }

      // setGPTResponse(GPTresponse + "\n" + response.data.message);


    } catch (error) {
      Alert.alert("Request Failed", "Check your network.");
      setIsLoading(false); // Stop loading in case of error
      
    }
}
  
  const askChatGpt = async () => {
    await initChatGpt();

  const question = questionAI;
  const response = axios.post(sharedConstants.apiRoot + '/addUserQuestion', {
    question: question,
  });
    
  listenToAnswerStreaming();
}

const canSend = questionAI.trim().length > 0 && !isLoading;

return (
    <SkyBackground>
      <KeyboardSpace style={styles.mainContainer}>
        <ScrollView contentContainerStyle={styles.answer} keyboardShouldPersistTaps="handled">
          {isLoading && <ActivityIndicator size="large" color={Theme.gold} />}
          {!isLoading && !GPTresponse.length && <Icon name="spark" size={72} weight={0.8} colour={Theme.gold} />}
          {!isLoading && GPTresponse.length > 0 && (
            <View style={styles.answerCard}>
              <Text style={styles.regular}>
                {GPTresponse.map((item, index) => (
                  <Text key={index} style={item.style}>{item.text}</Text>
                ))}
              </Text>
            </View>
          )}
        </ScrollView>
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            onChangeText={setQuestionAI}
            placeholder="Ask ChatGPT about your data"
            placeholderTextColor={Theme.inkSoft}
            selectionColor={Theme.gold}
            multiline={true}
            maxLength={200}
          />
          <IconButton name="send" label="send" solid={true} disabled={!canSend} onPress={askChatGpt} />
        </View>
      </KeyboardSpace>
    </SkyBackground>
);

}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    padding: Theme.gutter,
  },

  answer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  answerCard: {
    alignSelf: 'stretch',
    flexGrow: 1,
    marginBottom: 16,
    padding: 20,
    borderRadius: Theme.radius,
    backgroundColor: Theme.card,
  },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 6,
    borderRadius: 28,
    backgroundColor: Theme.card,
    ...softShadow,
  },

  input: {
    flex: 1,
    minHeight: Theme.touch,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: Theme.fontMedium,
    fontSize: 15,
    lineHeight: 20,
    color: Theme.ink,
  },

  bold: {
    fontFamily: Theme.fontBold,
  },

  regular: {
    fontFamily: Theme.font,
    fontSize: 15,
    lineHeight: 24,
    color: Theme.ink,
  },
});

export default AIAnalyticScreen;
