import React from 'react';

import Backup from './js/backup.js';
import Account from './js/account';
import QuestionEditor from './js/questionEditor/questionEditor.js';
import AnswerScreen from './js/answerScreen';
import DataVisualisationSingleQuestion from './js/dataVizzScreen/dataVisualisationSingleQuestion';
import TimelineView from './js/timeline/timelineView'
import Intro from './js/Intro.js'
import DebugScreen from './js/debugScreen'
import QuestionsListView from './js/questionsListView.js'

import Utils from './js/utils.js'
import DataManager from './js/dataManager'
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import Theme from './js/theme';
import Icon from './js/ui/icon';
import { skyLayout } from './js/Utils/skyBackground';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { navigationRef } from './js/Utils/NavigationService';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { Image, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import EditQuestionsScreen from './js/questionsScreens/editQuestionsScreen.js';
import SettingsScreen from './js/settingsScreen.jsx';
import DataAnalyticScreen from './js/dataVizzScreen/dataAnalyticScreen.js';

const JournalStack = createNativeStackNavigator();
const ManageStack = createNativeStackNavigator();
const AnalyseStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: Theme.sky, card: Theme.sky, text: Theme.ink, border: Theme.line, primary: Theme.ink },
};
const headerOptions = {
  headerShown: true,
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal',
  headerTitleAlign: 'center',
  headerTintColor: Theme.ink,
  headerTitleStyle: { fontFamily: Theme.fontBold, fontSize: 17 },
};

function JournalStackScreen() {
  return (
    <JournalStack.Navigator initialRouteName="Home" screenLayout={skyLayout}>
      <JournalStack.Screen
          name="Home"
          component={MainView}
          options={{ headerShown:false }}
      />
      <JournalStack.Screen name="Timeline" component={TimelineView} options={{ headerShown: false }} />
      {/* <JournalStack.Screen name="Calendar" component={CalendarComponent} options={{ headerShown: false }} /> */}
      <JournalStack.Screen name="Question Editor" component={QuestionEditor} options={{ headerShown:false }}/>
      <JournalStack.Screen name="Answer Screen" component={AnswerScreen} options={{ headerShown:false }}/>
      {getStackNavigator()}
    </JournalStack.Navigator>
  )
}

function ManageStackScreen() {
    return (
    <ManageStack.Navigator initialRouteName="Questions List Editor">
      <ManageStack.Screen name="Question Editor" component={QuestionEditor} options={{ headerShown:false }}/>
      <ManageStack.Screen name="Questions List Editor" component={EditQuestionsScreen} options={{ headerShown:false }}/>

    </ManageStack.Navigator>
  )
}

function SettingsStackScreen() {
    return (
      <SettingsStack.Navigator initialRouteName="Settings" screenLayout={skyLayout}>
        <SettingsStack.Screen name="Account" component={Account} options={headerOptions}/>
      <SettingsStack.Screen name="Settings" component={SettingsScreen} options={headerOptions}/>
      <SettingsStack.Screen name="Restore" component={Backup.restoreView} options={headerOptions}/>
      <SettingsStack.Screen name="Backup" component={Backup.backupView} options={headerOptions}/>
      <SettingsStack.Screen name="Debug" component={DebugScreen} options={headerOptions} />
    </SettingsStack.Navigator>
  )
}


function AnalyseStackScreen() {
    return (
      <AnalyseStack.Navigator initialRouteName="Data Viz Screen">
        <AnalyseStack.Screen name="Data Viz Screen" component={DataAnalyticScreen} options={{ headerShown:false }}/>
     </AnalyseStack.Navigator>
  )
}

const MyStack = () => {

  const [questionLoaded, setQuestionsLoaded] = React.useState(false);
  const [introFinished, setIntroFinished] = React.useState(false);

  function updateQuestions() {
    setQuestionsLoaded(true);
  }
  
  React.useEffect(() => {
    DataManager.addQuestionsListener("MyStack", updateQuestions);
  }, []);

  return (
    <SafeAreaProvider>
    <StatusBar barStyle="dark-content" />
    <View style={{height:"100%", width:"100%"}}>
    {!questionLoaded && <Image style={{resizeMode: 'cover', width:"100%", height:"100%"}} source={require("./resources/splash.jpg")}></Image>}
    {questionLoaded &&
    <SafeContent>
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
          <Tab.Navigator screenOptions={{ headerShown: false, tabBarShowLabel: false, tabBarStyle: styles.tabBar, tabBarItemStyle: styles.tabItem }} initialRouteName="Journal">
            <Tab.Screen name="Analyse" component={AnalyseStackScreen} options={tabOptions('mountain', 'Analyse')} />
            <Tab.Screen name="Journal" component={JournalStackScreen} options={tabOptions('journal', 'Journal')} />
            {/* <Tab.Screen name="Manage" component={ManageStackScreen} options={tabOptions('pencil', 'Manage')} /> */}
            <Tab.Screen name="SettingsTab" component={SettingsStackScreen} options={tabOptions('sliders', 'Settings')} />
          </Tab.Navigator>
    </NavigationContainer>
    </SafeContent>
    }
    {!introFinished && <Intro style={{position:"absolute", width:"100%", height:"100%", zIndex: 10, elevation:3 }} callback={() => {setIntroFinished(true)}}/>}
    
    </View>
    </SafeAreaProvider>
  );
};

/* The icon of the current tab is darker, with a gold dot below. */
function tabOptions(icon, label) {
  return {
    tabBarAccessibilityLabel: label,
    tabBarIcon: ({ focused }) => (
      <View style={styles.tab}>
        <Icon name={icon} size={26} colour={focused ? Theme.ink : Theme.inkFaint} weight={focused ? 2 : 1.7} />
        <View style={[styles.tabDot, focused && styles.tabDotFocused]} />
      </View>
    ),
  };
}

/*
* Keeps the screens below the status bar and the notch. Both iOS and Android now draw apps edge to edge.
* The top inset is used up here, so the navigators inside must not add it a second time.
*/
const SafeContent = ({ children }) => {
  const insets = useSafeAreaInsets();
  const innerInsets = React.useMemo(() => ({ ...insets, top: 0 }), [insets]);
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: Theme.sky }}>
      <SafeAreaInsetsContext.Provider value={innerInsets}>
        {children}
      </SafeAreaInsetsContext.Provider>
    </View>
  );
};

function getStackNavigator() {
  const listQuestions = DataManager.getQuestions();
  let optionsForth = Utils.horizontalScreenAnimation;
  optionsForth.headerShown = false;
  const listItemsforth = listQuestions.map((d) => <JournalStack.Screen name={d.id + "vizz"} component={DataVisualisationSingleQuestion} options={{headerShown:false}} key={d.id} initialParams={{ questionId: d.id }} />);
  // basically because i didn't find a better way, we put twice the screens with different animation.
  return listItemsforth;
}

const MainView = ({ navigation }) => {
  return (
    <QuestionsListView navigation={navigation} />
  )
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Theme.mist,
    borderTopWidth: 0,
    elevation: 0,
  },
  tabItem: {
    paddingTop: 8,
  },
  tab: {
    width: 44,
    height: 40,
    alignItems: 'center',
    gap: 6,
  },
  tabDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  tabDotFocused: {
    backgroundColor: Theme.gold,
  },
});

export default MyStack;