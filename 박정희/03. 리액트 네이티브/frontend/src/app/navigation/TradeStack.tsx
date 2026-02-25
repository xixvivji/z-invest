import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TradeAmountScreen from '../../screens/Trade/TradeAmountScreen';
import TradeCompleteScreen from '../../screens/Trade/TradeCompleteScreen';
import TradeConfirmScreen from '../../screens/Trade/TradeConfirmScreen';
import type { RootStackScreenProps, TradeStackParamList } from './types';

const TradeStack = createNativeStackNavigator<TradeStackParamList>();

export function TradeStackNavigator({ route }: RootStackScreenProps<'TradeStack'>) {
  const initialTicker = route.params?.ticker ?? 'TSLA';

  return (
    <TradeStack.Navigator>
      <TradeStack.Screen
        name="TradeAmount"
        component={TradeAmountScreen}
        initialParams={{ ticker: initialTicker }}
        options={{ title: 'Trade Amount' }}
      />
      <TradeStack.Screen name="TradeConfirm" component={TradeConfirmScreen} options={{ title: 'Trade Confirm' }} />
      <TradeStack.Screen name="TradeComplete" component={TradeCompleteScreen} options={{ title: 'Complete' }} />
    </TradeStack.Navigator>
  );
}
