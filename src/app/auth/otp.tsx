import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/api/auth.api';
import { getApiErrorMessage } from '@/api/client';
import { useAuthStore } from '@/stores/auth.store';
import { toLatinDigits, toPersianDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

const RESEND_SECONDS = 60;

export default function OtpVerifyScreen() {
  const { phone = '' } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleVerify = async () => {
    setError(null);
    const cleanCode = toLatinDigits(code).trim();
    if (cleanCode.length < 4) {
      setError('کد تایید را کامل وارد کنید.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ phone, code: cleanCode });
      await setSession(res);
      router.replace('/(tabs)/profile');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      await authApi.sendOtp(phone);
      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="تایید کد یکبارمصرف" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.infoBox}>
            <AppText color={colors.textSecondary} style={styles.infoText}>
              کد تایید ارسال‌شده به شماره{' '}
              <AppText weight="bold" color={colors.textPrimary}>
                {toPersianDigits(phone)}
              </AppText>{' '}
              را وارد کنید.
            </AppText>
          </View>

          <Input
            label="کد تایید"
            placeholder="------"
            keyboardType="number-pad"
            ltr
            maxLength={6}
            value={code}
            onChangeText={(val) => {
              setCode(val);
              if (error) setError(null);
            }}
            style={styles.otpInput}
          />

          {error ? (
            <View style={styles.errorBox}>
              <AppText color={colors.danger} style={styles.errorText}>
                {error}
              </AppText>
            </View>
          ) : null}

          <Button title="تایید و ورود" loading={loading} onPress={handleVerify} />

          <View style={styles.resendRow}>
            {secondsLeft > 0 ? (
              <AppText color={colors.textMuted} style={styles.timerText}>
                ارسال مجدد کد تا {toPersianDigits(secondsLeft)} ثانیه دیگر
              </AppText>
            ) : (
              <Pressable onPress={handleResend} disabled={resending}>
                <AppText weight="bold" color={colors.primary} style={styles.resendText}>
                  {resending ? 'در حال ارسال...' : 'ارسال مجدد کد تایید'}
                </AppText>
              </Pressable>
            )}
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
    gap: spacing.lg,
  },
  infoBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.lg,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 22,
  },
  otpInput: {
    textAlign: 'center',
    letterSpacing: 8,
    fontSize: 20,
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
  resendRow: {
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  timerText: {
    fontSize: 13,
  },
  resendText: {
    fontSize: 13,
  },
});
