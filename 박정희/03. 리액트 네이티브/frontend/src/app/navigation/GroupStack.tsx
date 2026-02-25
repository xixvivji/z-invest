import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import GroupDetailScreen from '../../screens/Group/GroupDetailScreen';
import GroupHomeScreen from '../../screens/Group/GroupHomeScreen';
import ProposalCreateScreen from '../../screens/Proposal/ProposalCreateScreen';
import ProposalDetailScreen from '../../screens/Proposal/ProposalDetailScreen';
import type { GroupStackParamList } from './types';

const Stack = createNativeStackNavigator<GroupStackParamList>();

export function GroupStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="GroupHome" component={GroupHomeScreen} options={{ title: 'Group' }} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} options={{ title: 'Group Detail' }} />
      <Stack.Screen name="ProposalCreate" component={ProposalCreateScreen} options={{ title: 'Proposal Create' }} />
      <Stack.Screen name="ProposalDetail" component={ProposalDetailScreen} options={{ title: 'Proposal Detail' }} />
    </Stack.Navigator>
  );
}
