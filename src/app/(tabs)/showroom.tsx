import { ComponentType, Ref, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { WebView, type WebViewProps } from 'react-native-webview';
import { Box, ExternalLink, RefreshCw } from 'lucide-react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppText } from '@/components/ui/AppText';
import { ErrorView } from '@/components/ui/StateViews';
import {
  DEFAULT_SHOWROOM_MODEL_SLUG,
  getShowroomUrl,
  SHOWROOM_MODELS,
} from '@/config/constants';
import { colors, radii, spacing } from '@/theme/tokens';

const NativeWebView = WebView as unknown as ComponentType<
  WebViewProps & { ref?: Ref<WebView> }
>;

export default function ShowroomScreen() {
  const { model } = useLocalSearchParams<{ model?: string }>();
  const [selectedSlug, setSelectedSlug] = useState<string>(
    model || DEFAULT_SHOWROOM_MODEL_SLUG
  );
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (model && model !== selectedSlug) {
      setSelectedSlug(model);
      setHasError(false);
      setIsLoading(true);
    }
  }, [model, selectedSlug]);

  const showroomUrl = getShowroomUrl(selectedSlug);

  const handleReload = () => {
    setHasError(false);
    setIsLoading(true);
    webViewRef.current?.reload();
  };

  return (
    <ScreenContainer>
      {/* Compact Header */}
      <View style={styles.header}>
        <View style={styles.headerRight}>
          <View style={styles.iconBadge}>
            <Box color={colors.primary} size={18} />
          </View>
          <View>
            <AppText weight="bold" style={styles.title}>
              نمایشگاه سه‌بعدی
            </AppText>
            <AppText color={colors.textMuted} style={styles.subtitle}>
              بررسی نصب قطعات روی مدل موتور
            </AppText>
          </View>
        </View>

        <Pressable
          onPress={handleReload}
          style={({ pressed }) => [styles.reloadBtn, pressed && { opacity: 0.75 }]}
          hitSlop={8}
        >
          <RefreshCw color={colors.textPrimary} size={17} />
        </Pressable>
      </View>

      {/* Model Selector (automatically scales as more models are added) */}
      {SHOWROOM_MODELS.length > 0 ? (
        <View style={styles.selectorBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.selectorContent}
          >
            {SHOWROOM_MODELS.map((item) => {
              const active = item.slug === selectedSlug;
              return (
                <Pressable
                  key={item.slug}
                  onPress={() => {
                    if (item.slug !== selectedSlug) {
                      setSelectedSlug(item.slug);
                      setHasError(false);
                      setIsLoading(true);
                    }
                  }}
                  style={[styles.modelChip, active && styles.modelChipActive]}
                >
                  <AppText
                    weight={active ? 'bold' : 'medium'}
                    color={active ? colors.textOnPrimary : colors.textSecondary}
                    style={styles.modelChipText}
                  >
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* 3D Viewer Surface */}
      <View style={styles.viewerContainer}>
        {hasError ? (
          <ErrorView
            message="بارگذاری نمایشگاه سه‌بعدی با خطا مواجه شد. اتصال اینترنت خود را بررسی کنید."
            onRetry={handleReload}
          />
        ) : Platform.OS === 'web' ? (
          <View style={styles.webFallbackCard}>
            <View style={styles.webFallbackIcon}>
              <Box color={colors.primary} size={36} />
            </View>
            <AppText weight="bold" style={styles.webFallbackTitle}>
              نمایشگاه سه‌بعدی در نسخه وب
            </AppText>
            <AppText color={colors.textSecondary} style={styles.webFallbackDesc}>
              سرور رایدرکس اجازه نمایش در iframe روی localhost را نمی‌دهد (CSP frame-ancestors).
              در نسخه موبایل اندروید و iOS این صفحه مستقیماً داخل اپ باز می‌شود.
            </AppText>
            <Pressable
              onPress={() => {
                if (typeof window !== 'undefined') {
                  window.open(showroomUrl, '_blank', 'noopener,noreferrer');
                }
              }}
              style={({ pressed }) => [styles.webOpenBtn, pressed && { opacity: 0.85 }]}
            >
              <ExternalLink color={colors.textOnPrimary} size={18} />
              <AppText weight="bold" color={colors.textOnPrimary} style={styles.webOpenBtnText}>
                باز کردن نمایشگاه سه‌بعدی در تب جدید
              </AppText>
            </Pressable>
          </View>
        ) : (
          <>
            <NativeWebView
              ref={webViewRef}
              source={{ uri: showroomUrl }}
              style={styles.webView}
              javaScriptEnabled
              domStorageEnabled
              allowsInlineMediaPlayback
              startInLoadingState={false}
              onLoadStart={() => {
                setIsLoading(true);
                setHasError(false);
              }}
              onLoadEnd={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false);
                setHasError(true);
              }}
              onHttpError={(e) => {
                if (e.nativeEvent.statusCode >= 500) {
                  setIsLoading(false);
                  setHasError(true);
                }
              }}
            />

            {isLoading ? (
              <View style={styles.loadingOverlay} pointerEvents="none">
                <ActivityIndicator color={colors.primary} size="large" />
                <AppText color={colors.textSecondary} style={styles.loadingText}>
                  در حال آماده‌سازی مدل سه‌بعدی...
                </AppText>
              </View>
            ) : null}
          </>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
  },
  subtitle: {
    fontSize: 11,
  },
  reloadBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorBar: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.background,
  },
  selectorContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  modelChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modelChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modelChipText: {
    fontSize: 12,
  },
  viewerContainer: {
    flex: 1,
    backgroundColor: colors.background,
    position: 'relative',
  },
  webView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 11, 13, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: 13,
  },
  webFallbackCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: 96,
    gap: spacing.md,
  },
  webFallbackIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: 'rgba(217, 4, 22, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  webFallbackTitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  webFallbackDesc: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 340,
  },
  webOpenBtn: {
    marginTop: spacing.sm,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: radii.full,
  },
  webOpenBtnText: {
    fontSize: 13,
  },
});
