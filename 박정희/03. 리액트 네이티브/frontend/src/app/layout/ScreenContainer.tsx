import React, { PropsWithChildren } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { tokens } from '../../shared/theme/tokens';

type Props = PropsWithChildren<{
  style?: ViewStyle;
}>;

export default function ScreenContainer({ children, style }: Props) {
  return <SafeAreaView style={[styles.container, style]}>{children}</SafeAreaView>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: tokens.spacing.lg,
    backgroundColor: tokens.color.background,
  },
});
