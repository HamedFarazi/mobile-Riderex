import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { AlertCircle, PackageOpen } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { colors, radii, spacing } from '@/theme/tokens';

export function LoadingView({ message = 'در حال بارگذاری...' }: { message?: string }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const auraScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1.15, 1.5],
  });

  const auraOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.72],
  });

  const badgeScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.97, 1.04],
  });

  return (
    <View style={styles.center}>
      <View style={styles.emblemWrap}>
        {/* Crimson Radial Glow */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.emblemAura,
            {
              opacity: auraOpacity,
              transform: [{ scale: auraScale }],
            },
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id="riderexLoadAura" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#D90416" stopOpacity="0.85" />
                <Stop offset="70%" stopColor="#D90416" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100" height="100" fill="url(#riderexLoadAura)" />
          </Svg>
        </Animated.View>

        {/* Dark Rounded-XL Riderex Emblem Box */}
        <Animated.View style={[styles.emblemBox, { transform: [{ scale: badgeScale }] }]}>
          <Image
            source={require('../../../assets/logo-transparent.png')}
            style={styles.emblemImg}
            contentFit="contain"
          />
        </Animated.View>
      </View>

      <AppText color={colors.textSecondary} weight="medium" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

export function ErrorView({
  message = 'خطا در دریافت اطلاعات',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.center}>
      <View style={styles.iconBoxError}>
        <AlertCircle color={colors.danger} size={28} />
      </View>
      <AppText weight="bold" style={styles.title}>
        مشکلی پیش آمد
      </AppText>
      <AppText color={colors.textSecondary} style={styles.message}>
        {message}
      </AppText>
      {onRetry ? (
        <Button title="تلاش مجدد" variant="secondary" onPress={onRetry} style={styles.retryBtn} />
      ) : null}
    </View>
  );
}

export function EmptyView({
  title = 'موردی یافت نشد',
  description,
}: {
  title?: string;
  description?: string;
}) {
  return (
    <View style={styles.center}>
      <View style={styles.iconBoxEmpty}>
        <PackageOpen color={colors.textMuted} size={28} />
      </View>
      <AppText weight="bold" style={styles.title}>
        {title}
      </AppText>
      {description ? (
        <AppText color={colors.textSecondary} style={styles.message}>
          {description}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  emblemWrap: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emblemAura: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    ...(Platform.OS === 'web'
      ? ({ filter: 'blur(10px)' } as object)
      : {}),
  },
  emblemBox: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#0B0D12',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    overflow: 'hidden',
    shadowColor: '#D90416',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 10,
    elevation: 8,
    ...(Platform.OS === 'web'
      ? ({ filter: 'drop-shadow(0px 0px 8px rgba(217, 4, 22, 0.55))' } as object)
      : {}),
  },
  emblemImg: {
    width: '100%',
    height: '100%',
  },
  iconBoxError: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    backgroundColor: colors.dangerMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxEmpty: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: spacing.xs,
    minWidth: 140,
  },
});
