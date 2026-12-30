import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Plus, Trash2 } from 'lucide-react-native';

import { getApiErrorMessage } from '@/api/client';
import { ordersApi } from '@/api/orders.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { toLatinDigits, toPersianDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

export default function AddressesScreen() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');

  const addressesQuery = useQuery({
    queryKey: ['addresses'],
    queryFn: ordersApi.getAddresses,
  });

  const createMutation = useMutation({
    mutationFn: ordersApi.createAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setShowForm(false);
      setRecipientName('');
      setPhone('');
      setProvince('');
      setCity('');
      setPostalCode('');
      setAddress('');
    },
    onError: (err) => Alert.alert('خطا', getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: ordersApi.deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
    onError: (err) => Alert.alert('خطا', getApiErrorMessage(err)),
  });

  const handleSave = () => {
    const cleanPhone = toLatinDigits(phone).trim();
    const cleanPostal = toLatinDigits(postalCode).trim();

    if (!recipientName.trim() || !province.trim() || !city.trim() || !address.trim()) {
      Alert.alert('اطلاعات ناقص', 'لطفاً تمام فیلدهای آدرس را تکمیل کنید.');
      return;
    }
    if (!/^09\d{9}$/.test(cleanPhone)) {
      Alert.alert('شماره نامعتبر', 'شماره موبایل گیرنده معتبر نیست.');
      return;
    }
    if (cleanPostal.length < 10) {
      Alert.alert('کد پستی نامعتبر', 'کد پستی باید ۱۰ رقم باشد.');
      return;
    }

    createMutation.mutate({
      recipientName: recipientName.trim(),
      phone: cleanPhone,
      province: province.trim(),
      city: city.trim(),
      postalCode: cleanPostal,
      address: address.trim(),
    });
  };

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader title="آدرس‌های من" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={() => setShowForm((prev) => !prev)}
            style={styles.addToggleBtn}
          >
            <Plus color={colors.primary} size={18} />
            <AppText weight="bold" color={colors.primary} style={styles.addToggleText}>
              {showForm ? 'بستن فرم آدرس جدید' : 'افزودن آدرس جدید'}
            </AppText>
          </Pressable>

          {showForm ? (
            <View style={styles.formCard}>
              <Input
                label="نام و نام خانوادگی گیرنده"
                placeholder="مثلاً: رضا کریمی"
                value={recipientName}
                onChangeText={setRecipientName}
              />
              <Input
                label="شماره موبایل گیرنده"
                placeholder="09123456789"
                keyboardType="phone-pad"
                ltr
                maxLength={11}
                value={phone}
                onChangeText={setPhone}
              />
              <View style={styles.rowInputs}>
                <Input
                  label="استان"
                  placeholder="تهران"
                  value={province}
                  onChangeText={setProvince}
                  containerStyle={styles.halfInput}
                />
                <Input
                  label="شهر"
                  placeholder="تهران"
                  value={city}
                  onChangeText={setCity}
                  containerStyle={styles.halfInput}
                />
              </View>
              <Input
                label="کد پستی ۱۰ رقمی"
                placeholder="1234567890"
                keyboardType="number-pad"
                ltr
                maxLength={10}
                value={postalCode}
                onChangeText={setPostalCode}
              />
              <Input
                label="آدرس دقیق پستی"
                placeholder="خیابان، کوچه، پلاک، واحد"
                multiline
                value={address}
                onChangeText={setAddress}
                style={styles.multilineInput}
              />
              <Button
                title="ثبت آدرس"
                loading={createMutation.isPending}
                onPress={handleSave}
              />
            </View>
          ) : null}

          {addressesQuery.isLoading ? (
            <LoadingView />
          ) : addressesQuery.isError ? (
            <ErrorView onRetry={() => addressesQuery.refetch()} />
          ) : (addressesQuery.data ?? []).length === 0 ? (
            <EmptyView
              title="هنوز آدرسی ثبت نشده است"
              description="برای ارسال سفارش، یک آدرس جدید اضافه کنید."
            />
          ) : (
            <View style={styles.list}>
              {(addressesQuery.data ?? []).map((item) => (
                <View key={item.id} style={styles.addressCard}>
                  <View style={styles.addressHeader}>
                    <View style={styles.addressTitleRow}>
                      <MapPin color={colors.primary} size={16} />
                      <AppText weight="bold" style={styles.recipientText}>
                        {item.recipientName || item.fullName || item.title || 'گیرنده'}
                      </AppText>
                    </View>
                    <Pressable
                      onPress={() => deleteMutation.mutate(item.id)}
                      disabled={deleteMutation.isPending}
                      hitSlop={8}
                    >
                      <Trash2 color={colors.danger} size={17} />
                    </Pressable>
                  </View>

                  <AppText color={colors.textSecondary} style={styles.addressBody}>
                    {[item.province, item.city, item.address || item.street]
                      .filter(Boolean)
                      .join('، ')}
                  </AppText>

                  <View style={styles.addressMeta}>
                    {item.phone ? (
                      <AppText color={colors.textMuted} style={styles.metaText}>
                        تلفن: {toPersianDigits(item.phone)}
                      </AppText>
                    ) : null}
                    {item.postalCode ? (
                      <AppText color={colors.textMuted} style={styles.metaText}>
                        کد پستی: {toPersianDigits(item.postalCode)}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              ))}
            </View>
          )}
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
    padding: spacing.lg,
    gap: spacing.lg,
  },
  addToggleBtn: {
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  addToggleText: {
    fontSize: 14,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfInput: {
    flex: 1,
  },
  multilineInput: {
    height: 76,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  list: {
    gap: spacing.md,
  },
  addressCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  recipientText: {
    fontSize: 14,
  },
  addressBody: {
    fontSize: 13,
    lineHeight: 21,
  },
  addressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  metaText: {
    fontSize: 11,
  },
});
