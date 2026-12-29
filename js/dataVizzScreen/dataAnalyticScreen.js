import React, {useRef, useEffect} from "react";
import { StyleSheet, View, Dimensions, ScrollView, Text, useWindowDimensions } from "react-native";
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import DataVisualisationScreen from "./dataVisualisationScreen";
import AIAnalyticScreen from "./AIAnalytics";
import Theme from '../theme';

const DataVisuRoute = () => (
  <DataVisualisationScreen></DataVisualisationScreen>
);

const AIRoute = (props) => (
  <AIAnalyticScreen></AIAnalyticScreen>
);

const renderScene = SceneMap({
  first: DataVisuRoute,
  second: AIRoute,
});

const getTabLabel = ({ route, focused }) => (
  <Text style={{ color: Theme.ink, opacity: focused ? 1 : 0.75, fontFamily: Theme.fontBold }}>
    {route.title}
  </Text>
);

const getTabBar = props => (
  <TabBar
    {...props}
    indicatorStyle={{ backgroundColor: Theme.gold }}
    style={{ backgroundColor: Theme.sky, elevation: 0, shadowOpacity: 0 }}
  />
  )


const DataAnalyticScreen = () => {
  const layout = useWindowDimensions();

  const [index, setIndex] = React.useState(0);
  const [routes] = React.useState([
    { key: 'first', title: 'Visualise' },
    { key: 'second', title: 'AI Analytics' },
  ]);

  return (
    <TabView
      navigationState={{ index, routes }}
      renderScene={renderScene}
      onIndexChange={setIndex}
      initialLayout={{ width: layout.width }}
      renderTabBar={getTabBar}
      commonOptions={{ label: getTabLabel }}
    />
  );
}

export default DataAnalyticScreen;