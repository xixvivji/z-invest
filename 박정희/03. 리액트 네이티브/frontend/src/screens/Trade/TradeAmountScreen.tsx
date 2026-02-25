import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { TradeStackScreenProps } from '../../app/navigation/types';
import { useTradeDraftStore } from '../../features/trade/model/useTradeDraftStore';
import { formatKRW } from '../../shared/lib/format';
import { tokens } from '../../shared/theme/tokens';

export default function TradeAmountScreen({ navigation, route }: TradeStackScreenProps<'TradeAmount'>) {
  const ticker = useTradeDraftStore((state) => state.ticker);
  const amountKRW = useTradeDraftStore((state) => state.amountKRW);
  const startDraft = useTradeDraftStore((state) => state.startDraft);
  const setAmount = useTradeDraftStore((state) => state.setAmount);

  useEffect(() => {
    startDraft(route.params.ticker);
  }, [route.params.ticker, startDraft]);

  const applyDelta = (delta: number) => {
    setAmount(amountKRW + delta);
  };

  const handleNext = () => {
    navigation.navigate('TradeConfirm', {
      ticker: ticker ?? route.params.ticker,
      amountKRW,
    });
  };

  return (
    <ScreenContainer>
      <View style={styles.section}>
        <Text style={styles.title}>Trade Amount</Text>
        <Text style={styles.text}>Ticker: {ticker ?? route.params.ticker}</Text>
        <Text style={styles.amount}>{formatKRW(amountKRW)}</Text>
      </View>

      <View style={styles.row}>
        <Pressable style={styles.smallButton} onPress={() => applyDelta(1_000)}>
          <Text style={styles.smallButtonText}>+1,000</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => applyDelta(5_000)}>
          <Text style={styles.smallButtonText}>+5,000</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => applyDelta(10_000)}>
          <Text style={styles.smallButtonText}>+10,000</Text>
        </Pressable>
      </View>

      <Pressable
        style={[styles.primaryButton, amountKRW <= 0 && styles.disabledButton]}
        disabled={amountKRW <= 0}
        onPress={handleNext}
      >
        <Text style={styles.primaryButtonText}>Next</Text>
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
  amount: {
    fontSize: 28,
    fontWeight: '700',
    color: tokens.color.text,
  },
  row: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    marginBottom: tokens.spacing.lg,
  },
  smallButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.spacing.md,
    alignItems: 'center',
    backgroundColor: tokens.color.surface,
  },
  smallButtonText: {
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
