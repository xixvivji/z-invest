import React from 'react';
import { StyleSheet, Text } from 'react-native';

import ScreenContainer from '../../app/layout/ScreenContainer';
import { tokens } from '../../shared/theme/tokens';

export default function MyScreen() {
  return (
    <ScreenContainer>
      <Text style={styles.title}>My</Text>
      <Text style={styles.text}>My page (placeholder)</Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.color.text,
    marginBottom: tokens.spacing.sm,
  },
  text: {
    color: tokens.color.mutedText,
  },
});
