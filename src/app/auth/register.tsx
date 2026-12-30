import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { toast } from 'sonner-native';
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

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const setSession = useAuthStore((s) => s.setSession);

  const handleRegister = async () => {
    const cleanPhone = toLatinDigits(phone).trim();

    if (name.trim().length < 2) {
      toast.error('لطفاً نام و نام خانوادگی را وارد کنید.');
      return;
    }
    if (!/^09\d{9}$/.test(cleanPhone)) {
      toast.error('شماره موبایل معتبر نیست (مثال: 09123456789)');
      return;
    }
    if (password.length < 6) {
      toast.error('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.register({
        name: name.trim(),
        phone: cleanPhone,
        password,
      });
      await setSession(res);
      toast.success('حساب کاربری با موفقیت ایجاد شد');
      router.replace('/(tabs)/profile');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="ثبت‌نام در رایدرکس" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <Input
              label="نام و نام خانوادگی"
              placeholder="مثلاً: علی محمدی"
              value={name}
              onChangeText={setName}
            />

            <Input
              label="شماره موبایل"
              placeholder="09123456789"
              keyboardType="phone-pad"
              ltr
              maxLength={11}
              value={phone}
              onChangeText={setPhone}
            />

            <Input
              label="رمز عبور"
              placeholder="حداقل ۶ کاراکتر"
              isPassword
              ltr
              value={password}
              onChangeText={setPassword}
            />

            <Button title="ایجاد حساب کاربری" loading={loading} onPress={handleRegister} />
          </View>

          <View style={styles.footer}>
            <AppText color={colors.textSecondary} style={styles.footerText}>
              قبلاً ثبت‌نام کرده‌اید؟
            </AppText>
            <Pressable onPress={() => router.back()}>
              <AppText weight="bold" color={colors.primary} style={styles.footerLink}>
                وارد شوید
              </AppText>
            </Pressable>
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
  form: {
    gap: spacing.lg,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  footerText: {
    fontSize: 13,
  },
  footerLink: {
    fontSize: 13,
  },
});
