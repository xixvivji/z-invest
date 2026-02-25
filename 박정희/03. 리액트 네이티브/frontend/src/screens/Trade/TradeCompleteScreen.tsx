import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { RootStackParamList, TradeStackScreenProps } from '../../app/navigation/types';
import { useTradeDraftStore } from '../../features/trade/model/useTradeDraftStore';
import { tokens } from '../../shared/theme/tokens';

export default function TradeCompleteScreen({ navigation, route }: TradeStackScreenProps<'TradeComplete'>) {
  const reset = useTradeDraftStore((state) => state.reset);

  const handleBackToFeed = () => {
    reset();
    navigation.popToTop();
    navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()?.navigate('Tabs');
  };

  return (
    <ScreenContainer>
      <View style={styles.section}>
        <Text style={styles.title}>Order Complete</Text>
        <Text style={styles.text}>orderId: {route.params.orderId}</Text>
      </View>

      <Pressable style={styles.button} onPress={handleBackToFeed}>
        <Text style={styles.buttonText}>Back to Feed</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: tokens.spacing.sm,
    marginBottom: tokens.spacing.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: tokens.color.text,
  },
  text: {
    color: tokens.color.mutedText,
  },
  button: {
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.spacing.md,
    alignItems: 'center',
    backgroundColor: tokens.color.primary,
  },
  buttonText: {
    color: tokens.color.onPrimary,
    fontWeight: '700',
  },
});
