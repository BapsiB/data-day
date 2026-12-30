import React, { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { TabView, SceneMap } from 'react-native-tab-view';
import Theme from '../theme';
import { Segments } from '../ui/buttons';
import AIAnalyticScreen from './AIAnalytics';
import DataVisualisationScreen from './dataVisualisationScreen';

const ROUTES = [
  { key: 'landscape', icon: 'mountain', label: 'Visualise' },
  { key: 'ai', icon: 'spark', label: 'AI Analytics' },
];

const renderScene = SceneMap({
  landscape: DataVisualisationScreen,
  ai: AIAnalyticScreen,
});

const DataAnalyticScreen = () => {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  return (
    <TabView
      style={styles.screen}
      navigationState={{ index, routes: ROUTES }}
      renderScene={renderScene}
      onIndexChange={setIndex}
      initialLayout={{ width }}
      renderTabBar={() => (
        <View style={styles.bar}>
          <Segments options={ROUTES} selected={index} onChange={setIndex} style={styles.segments} />
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Theme.sky,
  },
  bar: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segments: {
    width: 176,
  },
});

export default DataAnalyticScreen;
