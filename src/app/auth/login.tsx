import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { RiderexEmblem } from '@/components/ui/RiderexEmblem';
import { authApi } from '@/api/auth.api';
import { getApiErrorMessage } from '@/api/client';
import { useAuthStore } from '@/stores/auth.store';
import { toLatinDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

type LoginMode = 'otp' | 'password';

export default function LoginScreen() {
  const [mode, setMode] = useState<LoginMode>('otp');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const setSession = useAuthStore((s) => s.setSession);

  const normalizedPhone = toLatinDigits(phone).trim();

  const validatePhone = () => {
    if (!/^09\d{9}$/.test(normalizedPhone)) {
      setError('شماره موبایل معتبر نیست (مثال: 09123456789)');
      return false;
    }
    return true;
  };

  const handleOtpSubmit = async () => {
    setError(null);
    if (!validatePhone()) return;

    setLoading(true);
    try {
      await authApi.sendOtp(normalizedPhone);
      router.push({
        pathname: '/auth/otp',
        params: { phone: normalizedPhone },
      });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    setError(null);
    if (!validatePhone()) return;
    if (password.length < 6) {
      setError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login({ phone: normalizedPhone, password });
      await setSession(res);
      router.replace('/(tabs)/profile');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="ورود به رایدرکس" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandCard}>
            <RiderexEmblem size={64} />
            <View style={styles.wordmarkWrap}>
              <View style={styles.wordmarkRow}>
                <AppText weight="extraBold" color="#FFFFFF" style={styles.wordmarkText}>
                  RIDE
                </AppText>
                <AppText weight="extraBold" color={colors.primary} style={styles.wordmarkText}>
                  REX
                </AppText>
              </View>
              <AppText weight="medium" color={colors.primary} style={styles.wordmarkSub}>
                RISE BEYOND LIMITS
              </AppText>
            </View>
            <View style={styles.brandDivider} />
            <AppText weight="bold" color="#F8FAFC" style={styles.brandTitle}>
              خوش آمدید
            </AppText>
            <AppText color="#94A3B8" style={styles.subtitle}>
              برای مدیریت سفارش‌ها، آدرس‌ها و تکمیل خرید وارد حساب کاربری خود شوید
            </AppText>
          </View>

          <View style={styles.modeSwitch}>
            <Pressable
              onPress={() => {
                setMode('otp');
                setError(null);
              }}
              style={[styles.modeTab, mode === 'otp' && styles.modeTabActive]}
            >
              <AppText
                weight={mode === 'otp' ? 'bold' : 'medium'}
                color={mode === 'otp' ? colors.textOnPrimary : colors.textSecondary}
                style={styles.modeTabText}
              >
                کد یکبارمصرف (OTP)
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => {
                setMode('password');
                setError(null);
              }}
              style={[styles.modeTab, mode === 'password' && styles.modeTabActive]}
            >
              <AppText
                weight={mode === 'password' ? 'bold' : 'medium'}
                color={mode === 'password' ? colors.textOnPrimary : colors.textSecondary}
                style={styles.modeTabText}
              >
                رمز عبور
              </AppText>
            </Pressable>
          </View>

          <View style={styles.form}>
            <Input
              label="شماره موبایل"
              placeholder="09123456789"
              keyboardType="phone-pad"
              ltr
              value={phone}
              onChangeText={(val) => {
                setPhone(val);
                if (error) setError(null);
              }}
              maxLength={11}
            />

            {mode === 'password' ? (
              <Input
                label="رمز عبور"
                placeholder="••••••••"
                isPassword
                ltr
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (error) setError(null);
                }}
              />
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <AppText color={colors.danger} style={styles.errorText}>
                  {error}
                </AppText>
              </View>
            ) : null}

            <Button
              title={mode === 'otp' ? 'دریافت کد تایید' : 'ورود به حساب'}
              loading={loading}
              onPress={mode === 'otp' ? handleOtpSubmit : handlePasswordSubmit}
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footer}>
            <AppText color={colors.textSecondary} style={styles.footerText}>
              حساب کاربری ندارید؟
            </AppText>
            <Link href="/auth/register" asChild>
              <Pressable>
                <AppText weight="bold" color={colors.primary} style={styles.footerLink}>
                  ثبت‌نام کنید
                </AppText>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  brandCard: {
    backgroundColor: '#0E1016',
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: 'rgba(217, 4, 22, 0.25)',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
    ...Platform.select({
      web: {
        boxShadow: '0 12px 30px rgba(15, 23, 42, 0.14)',
      } as object,
      default: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.16,
        shadowRadius: 16,
        elevation: 6,
      },
    }),
  },
  wordmarkWrap: {
    alignItems: 'center',
    gap: 2,
  },
  wordmarkRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  wordmarkText: {
    fontSize: 18,
    letterSpacing: 1.5,
  },
  wordmarkSub: {
    fontSize: 9,
    letterSpacing: 3,
  },
  brandDivider: {
    width: 48,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(217, 4, 22, 0.55)',
    marginVertical: 4,
  },
  brandTitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeTab: {
    flex: 1,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTabActive: {
    backgroundColor: colors.primary,
  },
  modeTabText: {
    fontSize: 13,
  },
  form: {
    gap: spacing.lg,
  },
  errorBox: {
    backgroundColor: colors.dangerMuted,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: {
    fontSize: 13,
  },
  submitBtn: {
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  footerText: {
    fontSize: 13,
  },
  footerLink: {
    fontSize: 13,
  },
});
