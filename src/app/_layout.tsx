import { DarkTheme, DefaultTheme, Link, Stack, ThemeProvider } from 'expo-router';
import { Pressable, useColorScheme } from 'react-native';

import { ThemedText } from '@/components/themed-text';

/** Shown instead of the back arrow when a page was opened directly (refresh or shared link). */
function HomeButton() {
  return (
    <Link href="/" asChild>
      <Pressable accessibilityRole="button" style={{ paddingHorizontal: 16 }}>
        <ThemedText type="linkPrimary">‹ Home</ThemedText>
      </Pressable>
    </Link>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={({ navigation }) => (navigation.canGoBack() ? {} : { headerLeft: () => <HomeButton /> })}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="injury/[slug]" options={{ title: 'Injury' }} />
        <Stack.Screen name="body/[slug]" options={{ title: 'Body part' }} />
        <Stack.Screen name="admin" options={{ title: 'Admin' }} />
        <Stack.Screen name="log/new" options={{ title: 'Log an injury' }} />
        <Stack.Screen name="log/[id]" options={{ title: 'Injury log' }} />
      </Stack>
    </ThemeProvider>
  );
}
