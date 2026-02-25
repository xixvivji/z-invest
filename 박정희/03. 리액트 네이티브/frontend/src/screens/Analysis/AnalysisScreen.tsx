import React from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { TabScreenProps } from '../../app/navigation/types';
import { tokens } from '../../shared/theme/tokens';

export default function AnalysisScreen({ navigation }: TabScreenProps<'AI'>) {
  return (
    <ScreenContainer style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Briefing</Text>
          <Text style={styles.subtitle}>오늘의 시장 요약과 종목 브리핑</Text>
        </View>

        <View style={styles.searchWrap}>
          <MaterialIcons name="search" size={20} color={tokens.colors.mutedText} />
          <TextInput
            placeholder="종목명 또는 티커 검색"
            placeholderTextColor={tokens.colors.mutedText}
            style={styles.searchInput}
          />
        </View>

        <Pressable
          onPress={() => navigation.navigate('Feed', { screen: 'Detail', params: { ticker: 'NVDA' } })}
          style={[styles.heroCard, cardShadow]}
        >
          <ImageBackground
            source={{
              uri: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1200&q=80',
            }}
            imageStyle={styles.heroImage}
            style={styles.heroImageContainer}
          >
            <View style={styles.heroOverlay} />
            <View style={styles.heroInner}>
              <View style={styles.tickerBadge}>
                <Text style={styles.tickerBadgeText}>NVIDIA +2.45%</Text>
              </View>

              <View style={styles.heroBottom}>
                <Text style={styles.heroCaption}>AI 요약</Text>
                <Text style={styles.heroTitle}>엔비디아, AI 서버 수요 기대감 지속</Text>
                <Text style={styles.heroSubtitle} numberOfLines={2}>
                  실적 모멘텀과 데이터센터 투자 확대가 단기 상승 재료로 작용 중입니다.
                </Text>
                <View style={styles.heroButton}>
                  <Text style={styles.heroButtonText}>자세히 보기</Text>
                  <MaterialIcons name="arrow-forward" size={18} color="#24310b" />
                </View>
              </View>
            </View>
          </ImageBackground>
        </Pressable>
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
    gap: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xl,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: tokens.colors.mutedText,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.cardLight,
    borderRadius: tokens.radius.full,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    paddingHorizontal: tokens.spacing.md,
    height: 48,
    ...cardShadow,
  },
  searchInput: {
    flex: 1,
    color: tokens.colors.text,
    fontSize: 14,
  },
  heroCard: {
    borderRadius: tokens.radius.xl,
    overflow: 'hidden',
    backgroundColor: tokens.colors.cardDark,
  },
  heroImageContainer: {
    height: 280,
    justifyContent: 'space-between',
  },
  heroImage: {
    borderRadius: tokens.radius.xl,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
  },
  heroInner: {
    flex: 1,
    justifyContent: 'space-between',
    padding: tokens.spacing.lg,
  },
  tickerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(166, 228, 58, 0.95)',
    borderRadius: tokens.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tickerBadgeText: {
    color: '#24310b',
    fontWeight: '700',
    fontSize: 12,
  },
  heroBottom: {
    gap: tokens.spacing.sm,
  },
  heroCaption: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
  },
  heroTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    color: tokens.colors.white,
  },
  heroSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.9)',
  },
  heroButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: tokens.colors.primary,
    borderRadius: tokens.radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 2,
  },
  heroButtonText: {
    color: '#24310b',
    fontWeight: '700',
  },
});
