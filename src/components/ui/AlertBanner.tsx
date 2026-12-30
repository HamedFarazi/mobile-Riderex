import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { AlertCircle, CheckCircle2, X } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { colors, radii, spacing } from '@/theme/tokens';

interface AlertBannerProps {
  message: string;
  variant?: 'error' | 'success';
  onDismiss?: () => void;
}

export function AlertBanner({
  message,
  variant = 'error',
  onDismiss,
}: AlertBannerProps) {
  const isError = variant === 'error';
  const accent = isError ? '#DC2626' : '#16A34A';

  return (
    <View
      style={[
        styles.container,
        isError ? styles.errorContainer : styles.successContainer,
      ]}
    >
      <View style={[styles.iconBadge, isError ? styles.errorBadge : styles.successBadge]}>
        {isError ? (
          <AlertCircle color={accent} size={18} />
        ) : (
          <CheckCircle2 color={accent} size={18} />
        )}
      </View>

      <AppText
        weight="medium"
        color={isError ? '#991B1B' : '#166534'}
        style={styles.text}
      >
        {message}
      </AppText>

      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          hitSlop={8}
          accessibilityLabel="بستن پیام"
          style={styles.closeBtn}
        >
          <X color={isError ? '#B91C1C' : '#15803D'} size={15} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 12,
    ...Platform.select({
      web: {
        boxShadow: '0 6px 18px rgba(15, 23, 42, 0.06)',
      } as object,
      default: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
      },
    }),
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  successContainer: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBadge: {
    backgroundColor: '#FEE2E2',
  },
  successBadge: {
    backgroundColor: '#DCFCE7',
  },
  text: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 20,
    textAlign: 'right',
  },
  closeBtn: {
    width: 26,
    height: 26,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
