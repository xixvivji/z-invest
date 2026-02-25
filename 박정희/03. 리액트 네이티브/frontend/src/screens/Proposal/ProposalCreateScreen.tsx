import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { GroupStackScreenProps } from '../../app/navigation/types';
import { tokens } from '../../shared/theme/tokens';

export default function ProposalCreateScreen({ navigation, route }: GroupStackScreenProps<'ProposalCreate'>) {
  const { groupId } = route.params;

  return (
    <ScreenContainer>
      <View style={styles.section}>
        <Text style={styles.title}>Proposal Create</Text>
        <Text style={styles.text}>groupId: {groupId}</Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('ProposalDetail', { groupId, proposalId: 'proposal-new' })}
      >
        <Text style={styles.buttonText}>Open Created Proposal (temp)</Text>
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
    fontSize: 24,
    fontWeight: '700',
    color: tokens.color.text,
  },
  text: {
    color: tokens.color.mutedText,
  },
  button: {
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.lg,
    backgroundColor: tokens.color.primary,
  },
  buttonText: {
    color: tokens.color.onPrimary,
    fontWeight: '600',
    textAlign: 'center',
  },
});
