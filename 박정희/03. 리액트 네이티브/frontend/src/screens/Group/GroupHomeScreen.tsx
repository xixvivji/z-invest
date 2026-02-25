import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import ScreenContainer from '../../app/layout/ScreenContainer';
import type { GroupStackScreenProps } from '../../app/navigation/types';
import { tokens } from '../../shared/theme/tokens';

export default function GroupHomeScreen({ navigation }: GroupStackScreenProps<'GroupHome'>) {
  return (
    <ScreenContainer>
      <Text style={styles.title}>Group Home</Text>
      <Pressable style={styles.button} onPress={() => navigation.navigate('GroupDetail', { groupId: 'group-1' })}>
        <Text style={styles.buttonText}>Go to Group Detail</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.color.text,
    marginBottom: tokens.spacing.lg,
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
