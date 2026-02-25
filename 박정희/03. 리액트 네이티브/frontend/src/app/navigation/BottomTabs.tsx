import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import AnalysisScreen from '../../screens/Analysis/AnalysisScreen';
import MyScreen from '../../screens/My/MyScreen';
import PortfolioScreen from '../../screens/Portfolio/PortfolioScreen';
import { FeedStackNavigator } from './FeedStack';
import { GroupStackNavigator } from './GroupStack';
import type { RootStackParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

export function BottomTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Feed" component={FeedStackNavigator} />
      <Tab.Screen name="Portfolio" component={PortfolioScreen} />
      <Tab.Screen name="Group" component={GroupStackNavigator} />
      <Tab.Screen name="AI" component={AnalysisScreen} />
      <Tab.Screen name="My" component={MyScreen} />
    </Tab.Navigator>
  );
}

export type FeedRootNavigation = NativeStackNavigationProp<RootStackParamList>;
export type FeedTabNavigation = BottomTabNavigationProp<TabParamList>;
