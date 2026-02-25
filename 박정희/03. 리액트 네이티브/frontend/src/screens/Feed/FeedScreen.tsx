import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { FeedStackScreenProps, RootStackParamList, TabParamList } from '../../app/navigation/types';
import { formatKRW } from '../../shared/lib/format';
import { tokens } from '../../shared/theme/tokens';

const challenges = [
  {
    id: 'c1',
    title: '커피값 아껴서 여행가기',
    subtitle: '12일 연속 달성',
    progress: 0.72,
    color: '#fef3c7',
    accent: '#d97706',
  },
  {
    id: 'c2',
    title: '주 3회 투자 공부',
    subtitle: '이번 주 2/3 완료',
    progress: 0.66,
    color: '#dcfce7',
    accent: '#16a34a',
  },
] as const;

const recommendations = [
  {
    id: 'r1',
    title: 'Z세대를 위한 AI 반도체 체크포인트',
    subtitle: '엔비디아 실적 기대감 + AI 수요 확대',
    ticker: 'NVDA',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'r2',
    title: '전기차 공급망 다시 보기',
    subtitle: '테슬라, 배터리 원가 개선 포인트',
    ticker: 'TSLA',
    image:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80',
  },
] as const;

export default function FeedScreen({ navigation }: FeedStackScreenProps<'FeedHome'>) {
  const ticker = 'NVDA';

  const handleOpenTrade = () => {
    const rootNavigation = navigation
      .getParent<BottomTabNavigationProp<TabParamList>>()
      ?.getParent<NativeStackNavigationProp<RootStackParamList>>();

    rootNavigation?.navigate('TradeStack', { ticker });
  };

  return (
    <ScreenContainer style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <Image source={{ uri: 'https://i.pravatar.cc/120?img=32' }} style={styles.avatar} />
            <View style={styles.profileTextWrap}>
              <Text style={styles.greeting}>반가워요, 지수님!</Text>
              <Text style={styles.subGreeting}>오늘도 목표를 향해 한 걸음</Text>
            </View>
          </View>
          <Pressable style={styles.iconCircle}>
            <MaterialIcons name="notifications-none" size={22} color={tokens.colors.text} />
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <View style={styles.dreamIconBox}>
                <MaterialIcons name="rocket-launch" size={22} color={tokens.colors.backgroundDark} />
              </View>
              <View>
                <Text style={styles.cardTitle}>나의 드림 저축 🚀</Text>
                <Text style={styles.cardSubtitle}>유럽 여행 가기</Text>
              </View>
            </View>
            <View style={styles.deadlineChip}>
              <Text style={styles.deadlineText}>D-45</Text>
            </View>
          </View>

          <Text style={styles.amountText}>
            {formatKRW(850000)} / {formatKRW(2400000)}
          </Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '35%' }]} />
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.primaryActionButton} onPress={handleOpenTrade}>
              <Text style={styles.primaryActionText}>지금 채우기</Text>
            </Pressable>
            <Pressable style={styles.iconButton}>
              <MaterialIcons name="more-horiz" size={22} color={tokens.colors.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>진행 중인 챌린지 🔥</Text>
        </View>
        <View style={styles.grid}>
          {challenges.map((item) => (
            <View key={item.id} style={[styles.challengeCard, cardShadow]}>
              <View style={[styles.challengeBadge, { backgroundColor: item.color }]}>
                <MaterialIcons name="bolt" size={18} color={item.accent} />
              </View>
              <Text style={styles.challengeTitle}>{item.title}</Text>
              <Text style={styles.challengeSubtitle}>{item.subtitle}</Text>
              <View style={styles.challengeTrack}>
                <View style={[styles.challengeFill, { width: `${Math.round(item.progress * 100)}%` }]} />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>지수님을 위한 추천 💡</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
          {recommendations.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => navigation.navigate('Detail', { ticker: item.ticker })}
              style={[styles.recommendCard, cardShadow]}
            >
              <Image source={{ uri: item.image }} style={styles.recommendImage} />
              <View style={styles.recommendOverlay} />
              <View style={styles.recommendContent}>
                <View style={styles.recommendTickerChip}>
                  <Text style={styles.recommendTickerText}>{item.ticker}</Text>
                </View>
                <Text style={styles.recommendTitle}>{item.title}</Text>
                <Text style={styles.recommendSubtitle} numberOfLines={2}>
                  {item.subtitle}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>
    </ScreenContainer>
  );
}

const cardShadow = {
  shadowColor: '#000',
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

const styles = StyleSheet.create({
  screen: {
    backgroundColor: tokens.colors.backgroundLight,
  },
  content: {
    paddingBottom: tokens.spacing.xl,
    gap: tokens.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.full,
    marginRight: tokens.spacing.md,
  },
  profileTextWrap: {
    gap: 2,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  subGreeting: {
    fontSize: 13,
    color: tokens.colors.mutedText,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: tokens.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.cardLight,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  card: {
    backgroundColor: tokens.colors.cardLight,
    borderRadius: tokens.radius.xl,
    padding: tokens.spacing.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    gap: tokens.spacing.md,
    ...cardShadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  dreamIconBox: {
    width: 42,
    height: 42,
    borderRadius: tokens.radius.lg,
    backgroundColor: tokens.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  cardSubtitle: {
    fontSize: 13,
    color: tokens.colors.mutedText,
    marginTop: 2,
  },
  deadlineChip: {
    backgroundColor: '#eef6dd',
    borderRadius: tokens.radius.full,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 6,
  },
  deadlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#486018',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  progressTrack: {
    height: 10,
    borderRadius: tokens.radius.full,
    backgroundColor: '#edf0e8',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: tokens.colors.primary,
    borderRadius: tokens.radius.full,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
  },
  primaryActionButton: {
    flex: 1,
    backgroundColor: tokens.colors.backgroundDark,
    borderRadius: tokens.radius.lg,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryActionText: {
    color: tokens.colors.white,
    fontWeight: '600',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.cardLight,
  },
  sectionHeader: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  grid: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
  },
  challengeCard: {
    flex: 1,
    backgroundColor: tokens.colors.cardLight,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.md,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    gap: tokens.spacing.sm,
  },
  challengeBadge: {
    width: 30,
    height: 30,
    borderRadius: tokens.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  challengeSubtitle: {
    fontSize: 12,
    color: tokens.colors.mutedText,
    minHeight: 32,
  },
  challengeTrack: {
    height: 8,
    borderRadius: tokens.radius.full,
    backgroundColor: '#edf0e8',
    overflow: 'hidden',
    marginTop: 'auto',
  },
  challengeFill: {
    height: '100%',
    backgroundColor: tokens.colors.backgroundDark,
  },
  horizontalList: {
    gap: tokens.spacing.md,
    paddingRight: tokens.spacing.sm,
  },
  recommendCard: {
    width: 280,
    height: 180,
    borderRadius: tokens.radius.xl,
    overflow: 'hidden',
    backgroundColor: tokens.colors.cardDark,
  },
  recommendImage: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
  },
  recommendOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  recommendContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  recommendTickerChip: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(166, 228, 58, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: tokens.radius.full,
  },
  recommendTickerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#24310b',
  },
  recommendTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: tokens.colors.white,
  },
  recommendSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
  },
});
