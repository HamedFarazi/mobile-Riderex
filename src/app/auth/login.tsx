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
import { Image } from 'expo-image';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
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
          <View style={styles.brandBlock}>
            <Image
              source={require('../../../assets/logo-transparent.png')}
              style={styles.brandLogo}
              contentFit="contain"
            />
            <AppText color={colors.textSecondary} style={styles.subtitle}>
              برای مدیریت سفارش‌ها و سبد خرید وارد حساب خود شوید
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
  brandBlock: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  brandLogo: {
    width: 140,
    height: 76,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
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
