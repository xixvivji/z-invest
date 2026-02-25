import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { TradeStackScreenProps } from '../../app/navigation/types';
import { useTradeDraftStore } from '../../features/trade/model/useTradeDraftStore';
import { formatKRW } from '../../shared/lib/format';
import { tokens } from '../../shared/theme/tokens';

export default function TradeConfirmScreen({ navigation, route }: TradeStackScreenProps<'TradeConfirm'>) {
  const riskAccepted = useTradeDraftStore((state) => state.riskAccepted);
  const startDraft = useTradeDraftStore((state) => state.startDraft);
  const setAmount = useTradeDraftStore((state) => state.setAmount);
  const acceptRisk = useTradeDraftStore((state) => state.acceptRisk);

  useEffect(() => {
    startDraft(route.params.ticker);
    setAmount(route.params.amountKRW);
  }, [route.params.amountKRW, route.params.ticker, setAmount, startDraft]);

  const handleConfirm = () => {
    if (!riskAccepted) {
      return;
    }

    navigation.navigate('TradeComplete', {
      orderId: Date.now().toString(),
    });
  };

  return (
    <ScreenContainer>
      <View style={styles.section}>
        <Text style={styles.title}>Trade Confirm</Text>
        <Text style={styles.text}>Ticker: {route.params.ticker}</Text>
        <Text style={styles.text}>Amount: {formatKRW(route.params.amountKRW)}</Text>
      </View>

      <Pressable style={styles.toggle} onPress={() => acceptRisk(!riskAccepted)}>
        <Text style={styles.toggleText}>Risk accepted: {riskAccepted ? 'yes' : 'no'}</Text>
      </Pressable>

      <Pressable
        style={[styles.primaryButton, !riskAccepted && styles.disabledButton]}
        disabled={!riskAccepted}
        onPress={handleConfirm}
      >
        <Text style={styles.primaryButtonText}>Confirm</Text>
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
    fontSize: 16,
    color: tokens.color.mutedText,
  },
  toggle: {
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.surface,
    padding: tokens.spacing.md,
    marginBottom: tokens.spacing.lg,
  },
  toggleText: {
    color: tokens.color.text,
    fontWeight: '600',
  },
  primaryButton: {
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.spacing.md,
    alignItems: 'center',
    backgroundColor: tokens.color.primary,
  },
  disabledButton: {
    backgroundColor: tokens.color.disabled,
  },
  primaryButtonText: {
    color: tokens.color.onPrimary,
    fontWeight: '700',
  },
});
