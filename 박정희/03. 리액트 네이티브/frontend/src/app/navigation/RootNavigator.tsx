import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { BottomTabs } from './BottomTabs';
import { GroupStackNavigator } from './GroupStack';
import { TradeStackNavigator } from './TradeStack';
import type { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Tabs" component={BottomTabs} />
        <RootStack.Screen name="TradeStack" component={TradeStackNavigator} />
        <RootStack.Screen name="GroupStack" component={GroupStackNavigator} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
