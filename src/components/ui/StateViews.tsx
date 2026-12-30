import { StyleSheet, View } from 'react-native';
import { AlertCircle, PackageOpen } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { RiderexEmblem } from '@/components/ui/RiderexEmblem';
import { colors, radii, spacing } from '@/theme/tokens';

export function LoadingView({ message = 'در حال بارگذاری...' }: { message?: string }) {
  return (
    <View style={styles.center}>
      <RiderexEmblem size={56} />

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
