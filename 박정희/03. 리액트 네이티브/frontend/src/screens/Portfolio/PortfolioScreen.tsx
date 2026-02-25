import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import ScreenContainer from '../../app/layout/ScreenContainer';
import { formatKRW } from '../../shared/lib/format';
import { tokens } from '../../shared/theme/tokens';

export default function PortfolioScreen() {
  return (
    <ScreenContainer style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>포트폴리오 상세</Text>

        <View style={[styles.totalAssetCard, cardShadow]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.totalAssetLabel}>총자산</Text>
              <Text style={styles.totalAssetValue}>{formatKRW(5340000)}</Text>
            </View>
            <View style={styles.totalChangeChip}>
              <Text style={styles.totalChangeText}>+4.82%</Text>
            </View>
          </View>
          <Text style={styles.totalAssetSub}>이번 달 수익 {formatKRW(246000)}</Text>
        </View>

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.sectionTitle}>자산 구성</Text>
          <View style={styles.assetCompositionRow}>
            <View style={styles.chartPlaceholder}>
              <View style={styles.chartInnerCircle}>
                <Text style={styles.chartInnerText}>원형 차트</Text>
              </View>
            </View>

            <View style={styles.legendList}>
              <View style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: tokens.colors.primary }]} />
                <Text style={styles.legendLabel}>국내주식</Text>
                <Text style={styles.legendValue}>55%</Text>
              </View>
              <View style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: '#60a5fa' }]} />
                <Text style={styles.legendLabel}>해외주식</Text>
                <Text style={styles.legendValue}>20%</Text>
              </View>
              <View style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
                <Text style={styles.legendLabel}>현금</Text>
                <Text style={styles.legendValue}>25%</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.card, cardShadow]}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>보유 종목</Text>
            <MaterialIcons name="tune" size={20} color={tokens.colors.mutedText} />
          </View>

          <View style={styles.holdingItem}>
            <View style={styles.holdingLeft}>
              <View style={[styles.holdingIcon, { backgroundColor: '#eef6dd' }]}>
                <Text style={styles.holdingIconText}>삼</Text>
              </View>
              <View>
                <Text style={styles.holdingName}>삼성전자</Text>
                <Text style={styles.holdingMeta}>005930 · 12주</Text>
              </View>
            </View>
            <View style={styles.holdingRight}>
              <Text style={styles.holdingValue}>{formatKRW(912000)}</Text>
              <Text style={styles.holdingGain}>+3.2%</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.holdingItem}>
            <View style={styles.holdingLeft}>
              <View style={[styles.holdingIcon, { backgroundColor: '#e0ecff' }]}>
                <Text style={styles.holdingIconText}>N</Text>
              </View>
              <View>
                <Text style={styles.holdingName}>NVIDIA</Text>
                <Text style={styles.holdingMeta}>NVDA · 4주</Text>
              </View>
            </View>
            <View style={styles.holdingRight}>
              <Text style={styles.holdingValue}>{formatKRW(1740000)}</Text>
              <Text style={styles.holdingGain}>+8.7%</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: tokens.colors.backgroundLight,
  },
  content: {
    gap: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  totalAssetCard: {
    backgroundColor: tokens.colors.backgroundDark,
    borderRadius: tokens.radius.xl,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  totalAssetLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
  },
  totalAssetValue: {
    color: tokens.colors.white,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  totalChangeChip: {
    backgroundColor: 'rgba(166, 228, 58, 0.18)',
    borderRadius: tokens.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  totalChangeText: {
    color: '#b5f260',
    fontWeight: '700',
  },
  totalAssetSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  card: {
    backgroundColor: tokens.colors.cardLight,
    borderRadius: tokens.radius.xl,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  assetCompositionRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    alignItems: 'center',
  },
  chartPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: tokens.radius.full,
    backgroundColor: '#edf0e8',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 10,
    borderColor: tokens.colors.primary,
  },
  chartInnerCircle: {
    width: 84,
    height: 84,
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.colors.cardLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.border,
    paddingHorizontal: 8,
  },
  chartInnerText: {
    fontSize: 11,
    color: tokens.colors.mutedText,
    textAlign: 'center',
  },
  legendList: {
    flex: 1,
    gap: tokens.spacing.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: tokens.radius.full,
  },
  legendLabel: {
    flex: 1,
    color: tokens.colors.text,
    fontSize: 14,
  },
  legendValue: {
    color: tokens.colors.mutedText,
    fontWeight: '700',
  },
  holdingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
  },
  holdingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    flex: 1,
  },
  holdingIcon: {
    width: 38,
    height: 38,
    borderRadius: tokens.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  holdingIconText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#24310b',
  },
  holdingName: {
    fontSize: 15,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  holdingMeta: {
    fontSize: 12,
    color: tokens.colors.mutedText,
    marginTop: 2,
  },
  holdingRight: {
    alignItems: 'flex-end',
  },
  holdingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  holdingGain: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    color: tokens.colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: tokens.colors.border,
  },
});

const cardShadow = {
  shadowColor: '#000',
  shadowOpacity: 0.05,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};
