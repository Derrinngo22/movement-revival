import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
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
