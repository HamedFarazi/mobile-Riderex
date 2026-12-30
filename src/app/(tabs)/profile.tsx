import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import {
  ChevronLeft,
  Info,
  LogOut,
  MapPin,
  Package,
  PhoneCall,
  User as UserIcon,
} from 'lucide-react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/auth.store';
import { toPersianDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

export default function ProfileScreen() {
  const { user, isAuthenticated, isHydrated, isLoggingOut, logout } = useAuthStore();

  const displayName = user?.name || user?.fullName || 'کاربر رایدرکس';

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText weight="bold" style={styles.pageTitle}>
          حساب کاربری
        </AppText>

        {!isHydrated ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={colors.primary} />
            <AppText color={colors.textSecondary} style={styles.loadingText}>
              در حال بررسی وضعیت حساب...
            </AppText>
          </View>
        ) : !isAuthenticated ? (
          <>
            <View style={styles.guestCard}>
              <View style={styles.avatarCircle}>
                <UserIcon color={colors.primary} size={28} />
              </View>
              <AppText weight="bold" style={styles.guestTitle}>
                به رایدرکس خوش آمدید
              </AppText>
              <AppText color={colors.textSecondary} style={styles.guestDesc}>
                برای مشاهده سفارش‌ها، ثبت آدرس و تکمیل خرید وارد حساب کاربری خود شوید.
              </AppText>
              <Button
                title="ورود یا ثبت‌نام"
                onPress={() => router.push('/auth/login')}
                style={styles.loginBtn}
              />
            </View>

            <View style={styles.menuCard}>
              <Pressable onPress={() => router.push('/support')} style={styles.menuItem}>
                <View style={styles.menuItemRight}>
                  <PhoneCall color={colors.textSecondary} size={20} />
                  <AppText weight="medium" style={styles.menuLabel}>
                    پشتیبانی و تماس با ما
                  </AppText>
                </View>
                <ChevronLeft color={colors.textMuted} size={18} />
              </Pressable>

              <View style={styles.divider} />

              <Pressable onPress={() => router.push('/about')} style={styles.menuItem}>
                <View style={styles.menuItemRight}>
                  <Info color={colors.textSecondary} size={20} />
                  <AppText weight="medium" style={styles.menuLabel}>
                    درباره ما
                  </AppText>
                </View>
                <ChevronLeft color={colors.textMuted} size={18} />
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <View style={styles.userCard}>
              <View style={styles.avatarCircle}>
                <UserIcon color={colors.primary} size={28} />
              </View>
              <View style={styles.userInfo}>
                <AppText weight="bold" style={styles.userName}>
                  {displayName}
                </AppText>
                {user?.phone ? (
                  <AppText color={colors.textSecondary} style={styles.userPhone}>
                    {toPersianDigits(user.phone)}
                  </AppText>
                ) : null}
              </View>
            </View>

            <View style={styles.menuCard}>
              <Pressable onPress={() => router.push('/orders')} style={styles.menuItem}>
                <View style={styles.menuItemRight}>
                  <Package color={colors.textSecondary} size={20} />
                  <AppText weight="medium" style={styles.menuLabel}>
                    سفارش‌های من
                  </AppText>
                </View>
                <ChevronLeft color={colors.textMuted} size={18} />
              </Pressable>

              <View style={styles.divider} />

              <Pressable onPress={() => router.push('/checkout/addresses')} style={styles.menuItem}>
                <View style={styles.menuItemRight}>
                  <MapPin color={colors.textSecondary} size={20} />
                  <AppText weight="medium" style={styles.menuLabel}>
                    آدرس‌های ثبت‌شده
                  </AppText>
                </View>
                <ChevronLeft color={colors.textMuted} size={18} />
              </Pressable>

              <View style={styles.divider} />

              <Pressable onPress={() => router.push('/support')} style={styles.menuItem}>
                <View style={styles.menuItemRight}>
                  <PhoneCall color={colors.textSecondary} size={20} />
                  <AppText weight="medium" style={styles.menuLabel}>
                    پشتیبانی و تماس با ما
                  </AppText>
                </View>
                <ChevronLeft color={colors.textMuted} size={18} />
              </Pressable>

              <View style={styles.divider} />

              <Pressable onPress={() => router.push('/about')} style={styles.menuItem}>
                <View style={styles.menuItemRight}>
                  <Info color={colors.textSecondary} size={20} />
                  <AppText weight="medium" style={styles.menuLabel}>
                    درباره ما
                  </AppText>
                </View>
                <ChevronLeft color={colors.textMuted} size={18} />
              </Pressable>
            </View>

            <Pressable
              onPress={logout}
              disabled={isLoggingOut}
              style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.8 }]}
            >
              {isLoggingOut ? (
                <ActivityIndicator color={colors.danger} size="small" />
              ) : (
                <>
                  <LogOut color={colors.danger} size={18} />
                  <AppText weight="bold" color={colors.danger} style={styles.logoutText}>
                    خروج از حساب کاربری
                  </AppText>
                </>
              )}
            </Pressable>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: 110,
  },
  pageTitle: {
    fontSize: 20,
  },
  loadingCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: 13,
  },
  guestCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: radii.full,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: {
    fontSize: 17,
    textAlign: 'center',
  },
  guestDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
  },
  loginBtn: {
    width: '100%',
    marginTop: spacing.xs,
  },
  userCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontSize: 16,
  },
  userPhone: {
    fontSize: 13,
  },
  menuCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuLabel: {
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  logoutBtn: {
    height: 50,
    borderRadius: radii.md,
    backgroundColor: colors.dangerMuted,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  logoutText: {
    fontSize: 14,
  },
});
