import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

/** Scrollable, centered page with the app's standard padding. */
export function Screen({ children, topInset = 0 }: { children: ReactNode; topInset?: number }) {
  return (
    <ThemedView style={styles.fill}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: Spacing.four + topInset }]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>{children}</View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.six,
  },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
});
