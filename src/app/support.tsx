import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react-native';

import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { toPersianDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

export default function SupportScreen() {
  const contactQuery = useQuery({
    queryKey: ['catalog', 'contact-settings'],
    queryFn: catalogApi.getContactSettings,
  });

  const socialsQuery = useQuery({
    queryKey: ['catalog', 'footer-socials'],
    queryFn: catalogApi.getFooterSocials,
  });

  const contact = contactQuery.data;
  const socials = socialsQuery.data ?? [];
  const phone = contact?.supportPhone || contact?.phone;

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader title="پشتیبانی و تماس با ما" />

      {contactQuery.isLoading ? (
        <LoadingView />
      ) : contactQuery.isError ? (
        <ErrorView onRetry={() => contactQuery.refetch()} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <AppText weight="bold" style={styles.cardTitle}>
              راه‌های ارتباطی رایدرکس
            </AppText>

            {phone ? (
              <Pressable
                onPress={() => Linking.openURL(`tel:${phone}`)}
                style={styles.contactRow}
              >
                <Phone color={colors.primary} size={18} />
                <View style={styles.contactInfo}>
                  <AppText color={colors.textMuted} style={styles.contactLabel}>
                    تلفن پشتیبانی
                  </AppText>
                  <AppText weight="bold" style={styles.contactVal}>
                    {toPersianDigits(phone)}
                  </AppText>
                </View>
              </Pressable>
            ) : null}

            {contact?.email ? (
              <Pressable
                onPress={() => Linking.openURL(`mailto:${contact.email}`)}
                style={styles.contactRow}
              >
                <Mail color={colors.primary} size={18} />
                <View style={styles.contactInfo}>
                  <AppText color={colors.textMuted} style={styles.contactLabel}>
                    ایمیل
                  </AppText>
                  <AppText weight="medium" style={styles.contactVal}>
                    {contact.email}
                  </AppText>
                </View>
              </Pressable>
            ) : null}

            {contact?.workingHours ? (
              <View style={styles.contactRow}>
                <Clock color={colors.primary} size={18} />
                <View style={styles.contactInfo}>
                  <AppText color={colors.textMuted} style={styles.contactLabel}>
                    ساعات پاسخگویی
                  </AppText>
                  <AppText style={styles.contactVal}>{contact.workingHours}</AppText>
                </View>
              </View>
            ) : null}

            {contact?.address ? (
              <View style={styles.contactRow}>
                <MapPin color={colors.primary} size={18} />
                <View style={styles.contactInfo}>
                  <AppText color={colors.textMuted} style={styles.contactLabel}>
                    نشانی
                  </AppText>
                  <AppText style={styles.contactVal}>{contact.address}</AppText>
                </View>
              </View>
            ) : null}
          </View>

          {socials.length > 0 ? (
            <View style={styles.card}>
              <AppText weight="bold" style={styles.cardTitle}>
                شبکه‌های اجتماعی
              </AppText>
              {socials.map((soc, idx) => (
                <Pressable
                  key={soc.id || idx}
                  onPress={() => {
                    if (soc.url) Linking.openURL(soc.url);
                  }}
                  style={styles.socialRow}
                >
                  <AppText weight="medium" style={styles.socialName}>
                    {soc.title || soc.name || soc.platform || 'شبکه اجتماعی'}
                  </AppText>
                  <ExternalLink color={colors.textMuted} size={16} />
                </Pressable>
              ))}
            </View>
          ) : null}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: {
    fontSize: 15,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  contactInfo: {
    flex: 1,
    gap: 2,
  },
  contactLabel: {
    fontSize: 11,
  },
  contactVal: {
    fontSize: 13,
    lineHeight: 20,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  socialName: {
    fontSize: 14,
  },
});
