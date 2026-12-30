import { useEffect } from 'react';
import { I18nManager, Platform, View, StyleSheet } from 'react-native';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner-native';
import {
  useFonts,
  Vazirmatn_400Regular,
  Vazirmatn_500Medium,
  Vazirmatn_700Bold,
  Vazirmatn_800ExtraBold,
} from '@expo-google-fonts/vazirmatn';

import { colors, fonts } from '@/theme/tokens';
import { useAuthStore } from '@/stores/auth.store';

// Enforce RTL layout for Persian UI (native + web)
I18nManager.allowRTL(true);
if (!I18nManager.isRTL) {
  I18nManager.forceRTL(true);
}
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'fa';
  if (document.body) {
    document.body.dir = 'rtl';
  }
}

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore if already prevented or not supported
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60 * 1000,
    },
  },
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Vazirmatn_400Regular,
    Vazirmatn_500Medium,
    Vazirmatn_700Bold,
    Vazirmatn_800ExtraBold,
  });

  const hydrateAuth = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return <View style={styles.splashFallback} />;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.textPrimary,
              headerTitleStyle: {
                fontFamily: fonts.bold,
                fontSize: 16,
              },
              animation: 'slide_from_left',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="auth/login" options={{ headerShown: false }} />
            <Stack.Screen name="auth/otp" options={{ headerShown: false }} />
            <Stack.Screen name="auth/register" options={{ headerShown: false }} />
            <Stack.Screen name="catalog/products" options={{ headerShown: false }} />
            <Stack.Screen name="product/[slug]" options={{ headerShown: false }} />
            <Stack.Screen name="checkout/index" options={{ headerShown: false }} />
            <Stack.Screen name="checkout/addresses" options={{ headerShown: false }} />
            <Stack.Screen name="payment/result" options={{ headerShown: false }} />
            <Stack.Screen name="orders/index" options={{ headerShown: false }} />
            <Stack.Screen name="orders/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="support" options={{ headerShown: false }} />
          </Stack>
          <Toaster
            position="top-center"
            richColors
            closeButton
            duration={3800}
            offset={16}
            toastOptions={{
              style: {
                borderRadius: 16,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.12)',
              },
              titleStyle: {
                fontFamily: fonts.bold,
                fontSize: 13.5,
                textAlign: 'right',
              },
              descriptionStyle: {
                fontFamily: fonts.regular,
                fontSize: 12,
                textAlign: 'right',
              },
            }}
          />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  splashFallback: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
