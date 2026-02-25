import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { FeedStackScreenProps, RootStackParamList, TabParamList } from '../../app/navigation/types';
import { tokens } from '../../shared/theme/tokens';

const ranges = ['1일', '1주', '1개월', '1년'] as const;

type Range = (typeof ranges)[number];

export default function DetailScreen({ navigation, route }: FeedStackScreenProps<'Detail'>) {
  const [selectedRange, setSelectedRange] = useState<Range>('1주');
  const ticker = route.params?.ticker ?? 'NVDA';

  const meta = useMemo(() => {
    if (ticker === 'NVDA') {
      return {
        name: '엔비디아',
        subtitle: 'AI 반도체 · 미국 주식',
        price: '$896.20',
        change: '+2.45%',
        changePositive: true,
      };
    }

    return {
      name: ticker,
      subtitle: '미국 주식',
      price: '$214.10',
      change: '+0.84%',
      changePositive: true,
    };
  }, [ticker]);

  const handleOpenTrade = () => {
    const rootNavigation = navigation
      .getParent<BottomTabNavigationProp<TabParamList>>()
      ?.getParent<NativeStackNavigationProp<RootStackParamList>>();

    rootNavigation?.navigate('TradeStack', { ticker });
  };

  return (
    <ScreenContainer style={styles.screen}>
      <View style={styles.wrapper}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.topBar}>
            <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
              <MaterialIcons name="arrow-back-ios-new" size={18} color={tokens.colors.text} />
            </Pressable>
            <View style={styles.titleWrap}>
              <Text style={styles.title}>{`${meta.name} (${ticker})`}</Text>
              <Text style={styles.subtitle}>{meta.subtitle}</Text>
            </View>
          </View>

          <View style={styles.priceCard}>
            <Text style={styles.priceLabel}>현재가</Text>
            <Text style={styles.price}>{meta.price}</Text>
            <View
              style={[
                styles.changeChip,
                meta.changePositive ? styles.changePositive : styles.changeNegative,
              ]}
            >
              <Text
                style={[
                  styles.changeText,
                  meta.changePositive ? styles.changePositiveText : styles.changeNegativeText,
                ]}
              >
                {meta.change}
              </Text>
            </View>
          </View>

          <View style={[styles.card, cardShadow]}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>가격 차트</Text>
              <MaterialIcons name="show-chart" size={20} color={tokens.colors.mutedText} />
            </View>
            <View style={styles.chartPlaceholder}>
              <View style={styles.chartLine} />
              <View style={[styles.chartLine, styles.chartLineShort]} />
              <Text style={styles.chartText}>차트 영역 (placeholder)</Text>
            </View>
            <View style={styles.rangeRow}>
              {ranges.map((range) => {
                const active = range === selectedRange;
                return (
                  <Pressable
                    key={range}
                    style={[styles.rangeButton, active && styles.rangeButtonActive]}
                    onPress={() => setSelectedRange(range)}
                  >
                    <Text style={[styles.rangeButtonText, active && styles.rangeButtonTextActive]}>{range}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[styles.card, cardShadow]}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>AI 투자 의견</Text>
              <View style={styles.badgePrimary}>
                <Text style={styles.badgePrimaryText}>Strong Buy</Text>
              </View>
            </View>
            <Text style={styles.aiPercent}>88%</Text>
            <Text style={styles.bodyText}>
              실적 기대감과 AI 인프라 수요 확대로 단기 모멘텀이 강합니다. 변동성은 높아 분할 접근이 유리합니다.
            </Text>
          </View>

          <View style={[styles.card, cardShadow]}>
            <Text style={styles.cardTitle}>뉴스 감성 지수</Text>
            <View style={styles.rowBetween}>
              <Text style={styles.sentimentLabel}>매우 긍정</Text>
              <Text style={styles.sentimentValue}>82 / 100</Text>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: '82%' }]} />
            </View>
          </View>

          <View style={[styles.card, cardShadow]}>
            <Text style={styles.cardTitle}>투자 위험도</Text>
            <View style={styles.rowBetween}>
              <Text style={styles.bodyText}>최근 변동성 기준으로 단기 리스크는 존재하지만 추세는 견조합니다.</Text>
              <View style={styles.riskBadge}>
                <Text style={styles.riskBadgeText}>보통</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.ctaBar, cardShadow]}>
          <Pressable style={styles.secondaryCta}>
            <Text style={styles.secondaryCtaText}>모의 투자</Text>
          </Pressable>
          <Pressable style={styles.primaryCta} onPress={handleOpenTrade}>
            <Text style={styles.primaryCtaText}>즉시 투자</Text>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: tokens.colors.backgroundLight,
  },
  wrapper: {
    flex: 1,
  },
  content: {
    paddingBottom: 120,
    gap: tokens.spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    marginBottom: tokens.spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: tokens.radius.full,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.cardLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: tokens.colors.mutedText,
    marginTop: 2,
  },
  priceCard: {
    backgroundColor: tokens.colors.backgroundDark,
    borderRadius: tokens.radius.xl,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  priceLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
  },
  price: {
    color: tokens.colors.white,
    fontSize: 30,
    fontWeight: '700',
  },
  changeChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: tokens.radius.full,
  },
  changePositive: {
    backgroundColor: 'rgba(22, 163, 74, 0.18)',
  },
  changeNegative: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  changeText: {
    fontWeight: '700',
    fontSize: 12,
  },
  changePositiveText: {
    color: '#9af0bb',
  },
  changeNegativeText: {
    color: '#fca5a5',
  },
  card: {
    backgroundColor: tokens.colors.cardLight,
    borderRadius: tokens.radius.xl,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: tokens.colors.text,
    flexShrink: 1,
  },
  chartPlaceholder: {
    height: 160,
    borderRadius: tokens.radius.lg,
    backgroundColor: '#f0f4ea',
    borderWidth: 1,
    borderColor: '#e5edd7',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    gap: tokens.spacing.sm,
  },
  chartLine: {
    position: 'absolute',
    width: '82%',
    height: 3,
    backgroundColor: '#a6e43a',
    borderRadius: tokens.radius.full,
    transform: [{ rotate: '-7deg' }, { translateY: -6 }],
  },
  chartLineShort: {
    width: '58%',
    backgroundColor: '#6f8c2a',
    transform: [{ rotate: '8deg' }, { translateY: 20 }],
  },
  chartText: {
    color: '#516331',
    fontWeight: '600',
  },
  rangeRow: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
  },
  rangeButton: {
    flex: 1,
    borderRadius: tokens.radius.full,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.cardLight,
    paddingVertical: 9,
    alignItems: 'center',
  },
  rangeButtonActive: {
    backgroundColor: '#eef6dd',
    borderColor: '#d6e8ad',
  },
  rangeButtonText: {
    color: tokens.colors.mutedText,
    fontSize: 12,
    fontWeight: '600',
  },
  rangeButtonTextActive: {
    color: '#486018',
  },
  badgePrimary: {
    backgroundColor: '#eef6dd',
    borderRadius: tokens.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgePrimaryText: {
    color: '#486018',
    fontSize: 12,
    fontWeight: '700',
  },
  aiPercent: {
    fontSize: 28,
    fontWeight: '800',
    color: tokens.colors.text,
  },
  bodyText: {
    color: tokens.colors.mutedText,
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  sentimentLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  sentimentValue: {
    fontSize: 12,
    color: tokens.colors.mutedText,
  },
  barTrack: {
    marginTop: 4,
    height: 10,
    borderRadius: tokens.radius.full,
    backgroundColor: '#edf0e8',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: tokens.colors.success,
  },
  riskBadge: {
    backgroundColor: '#fff7ed',
    borderRadius: tokens.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  riskBadgeText: {
    color: '#c2410c',
    fontWeight: '700',
    fontSize: 12,
  },
  ctaBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(247,248,246,0.96)',
    borderTopWidth: 1,
    borderTopColor: tokens.colors.border,
    paddingTop: tokens.spacing.md,
    paddingBottom: tokens.spacing.sm,
    flexDirection: 'row',
    gap: tokens.spacing.sm,
  },
  secondaryCta: {
    flex: 1,
    backgroundColor: tokens.colors.cardLight,
    borderColor: tokens.colors.border,
    borderWidth: 1,
    borderRadius: tokens.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  secondaryCtaText: {
    color: tokens.colors.text,
    fontWeight: '700',
  },
  primaryCta: {
    flex: 1.4,
    backgroundColor: tokens.colors.primary,
    borderRadius: tokens.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  primaryCtaText: {
    color: '#24310b',
    fontWeight: '800',
  },
});

const cardShadow = {
  shadowColor: '#000',
  shadowOpacity: 0.05,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};
