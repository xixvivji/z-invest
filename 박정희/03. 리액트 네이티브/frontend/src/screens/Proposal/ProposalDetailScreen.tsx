import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { GroupStackScreenProps } from '../../app/navigation/types';
import { tokens } from '../../shared/theme/tokens';

export default function ProposalDetailScreen({ route }: GroupStackScreenProps<'ProposalDetail'>) {
  const { groupId, proposalId } = route.params;

  return (
    <ScreenContainer>
      <View style={styles.section}>
        <Text style={styles.title}>Proposal Detail</Text>
        <Text style={styles.text}>groupId: {groupId}</Text>
        <Text style={styles.text}>proposalId: {proposalId}</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: tokens.spacing.sm,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.color.text,
  },
  text: {
    color: tokens.color.mutedText,
  },
});
