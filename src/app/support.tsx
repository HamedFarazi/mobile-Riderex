import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import {
  AtSign,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react-native';

import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { resolveMediaUrl } from '@/utils/media';
import { colors, radii, spacing } from '@/theme/tokens';

function getSocialVisual(key?: string) {
  switch (key) {
    case 'instagram':
      return {
        color: '#E4405F',
        border: 'rgba(228, 64, 95, 0.45)',
        Icon: AtSign,
      };
    case 'telegram':
      return {
        color: '#26A5E4',
        border: 'rgba(38, 165, 228, 0.45)',
        Icon: Send,
      };
    case 'bale':
      return {
        color: '#0CBC8D',
        border: 'rgba(12, 188, 141, 0.45)',
        Icon: MessageCircle,
      };
    case 'rubika':
      return {
        color: '#B8CE01',
        border: 'rgba(121, 67, 135, 0.55)',
        Icon: Sparkles,
      };
    case 'neshan':
      return {
        color: '#FF3448',
        border: 'rgba(217, 4, 22, 0.5)',
        Icon: MapPin,
      };
    case 'linkedin':
      return {
        color: '#0A66C2',
        border: 'rgba(10, 102, 194, 0.5)',
        Icon: Globe,
      };
    default:
      return {
        color: '#E5E7EB',
        border: 'rgba(255, 255, 255, 0.18)',
        Icon: ExternalLink,
      };
  }
}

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
  const socials = (socialsQuery.data ?? []).filter((s) => s.enabled !== false);
  const phones = [
    contact?.primaryPhone,
    contact?.secondaryPhone,
    contact?.supportPhone,
    contact?.phone,
  ].filter((p, i, arr): p is string => Boolean(p) && arr.indexOf(p) === i);

  const instagramItem = socials.find((s) => s.key === 'instagram');
  const workingLine1 = contact?.workingHoursLine1 || contact?.workingHours;
  const workingLine2 = contact?.workingHoursLine2;

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader title="پشتیبانی و تماس با ما" />

      {contactQuery.isLoading ? (
        <LoadingView />
      ) : contactQuery.isError ? (
        <ErrorView onRetry={() => contactQuery.refetch()} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Contact Information Card (Warm Riderex Light Card matching website) */}
          <View style={styles.contactCard}>
            <AppText weight="bold" color="#17191E" style={styles.cardTitle}>
              اطلاعات تماس
            </AppText>

            {phones.length > 0 ? (
              <View style={styles.rowBlock}>
                <View style={styles.iconBox}>
                  <Phone color={colors.primary} size={18} />
                </View>
                <View style={styles.infoCol}>
                  <AppText weight="bold" color="#17191E" style={styles.infoTitle}>
                    تلفن پشتیبانی و فروش
                  </AppText>
                  <View style={styles.phoneList}>
                    {phones.map((num) => (
                      <Pressable
                        key={num}
                        onPress={() => Linking.openURL(`tel:${num}`)}
                        hitSlop={4}
                      >
                        <AppText weight="medium" color="#737782" style={styles.phoneText}>
                          {num}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            ) : null}

            {instagramItem ? (
              <View style={[styles.rowBlock, styles.rowDivider]}>
                <View style={styles.iconBox}>
                  <AtSign color={colors.primary} size={18} />
                </View>
                <View style={styles.infoCol}>
                  <AppText weight="bold" color="#17191E" style={styles.infoTitle}>
                    اینستاگرام رایدرکس
                  </AppText>
                  <Pressable
                    onPress={() => Linking.openURL(instagramItem.url)}
                    style={styles.inlineLink}
                  >
                    <AppText weight="medium" color="#737782" style={styles.handleText}>
                      @riderex.ir
                    </AppText>
                    <ExternalLink color="#737782" size={13} />
                  </Pressable>
                </View>
              </View>
            ) : null}

            {contact?.address ? (
              <View style={[styles.rowBlock, styles.rowDivider]}>
                <View style={styles.iconBox}>
                  <MapPin color={colors.primary} size={18} />
                </View>
                <View style={styles.infoCol}>
                  <AppText weight="bold" color="#17191E" style={styles.infoTitle}>
                    آدرس فروشگاه
                  </AppText>
                  <AppText color="#737782" style={styles.infoDesc}>
                    {contact.address}
                  </AppText>
                </View>
              </View>
            ) : null}

            {workingLine1 || workingLine2 ? (
              <View style={[styles.rowBlock, styles.rowDivider]}>
                <View style={styles.iconBox}>
                  <Clock color={colors.primary} size={18} />
                </View>
                <View style={styles.infoCol}>
                  <AppText weight="bold" color="#17191E" style={styles.infoTitle}>
                    ساعات کاری
                  </AppText>
                  {workingLine1 ? (
                    <AppText color="#737782" style={styles.infoDesc}>
                      {workingLine1}
                    </AppText>
                  ) : null}
                  {workingLine2 ? (
                    <AppText color="#737782" style={styles.infoDesc}>
                      {workingLine2}
                    </AppText>
                  ) : null}
                </View>
              </View>
            ) : null}
          </View>

          {/* Dark Glass Social Pills matching website footer */}
          {socials.length > 0 ? (
            <View style={styles.socialsSection}>
              <AppText weight="bold" style={styles.socialsTitle}>
                شبکه‌های اجتماعی
              </AppText>
              <View style={styles.socialPillsWrap}>
                {socials.map((soc, idx) => {
                  const visual = getSocialVisual(soc.key);
                  const IconComp = visual.Icon;
                  const title = soc.label || soc.title || soc.name || soc.platform || 'شبکه اجتماعی';
                  return (
                    <Pressable
                      key={soc.key || soc.id || idx}
                      onPress={() => {
                        if (soc.url) Linking.openURL(soc.url);
                      }}
                      style={({ pressed }) => [
                        styles.socialPill,
                        { borderColor: visual.border },
                        pressed && { opacity: 0.82, transform: [{ scale: 0.97 }] },
                      ]}
                    >
                      <IconComp color={visual.color} size={16} />
                      <AppText weight="bold" color="#F3F4F6" style={styles.socialPillText}>
                        {title}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Trust Seals (eNamad & Zibal) */}
          <View style={styles.trustSection}>
            <AppText weight="bold" style={styles.socialsTitle}>
              نمادهای اعتماد و پرداخت
            </AppText>
            <View style={styles.trustRow}>
              <Pressable
                onPress={() =>
                  Linking.openURL(
                    'https://trustseal.enamad.ir/?id=9131650&Code=W0mD8o9HSJzrMgs11Ae56g0a3PWatP6V'
                  )
                }
                style={({ pressed }) => [styles.trustCard, pressed && { opacity: 0.85 }]}
              >
                <Image
                  source={{ uri: resolveMediaUrl('/images/enamad-logo.png') ?? undefined }}
                  style={styles.trustImg}
                  contentFit="contain"
                />
              </Pressable>

              <Pressable
                onPress={() => Linking.openURL('https://gateway.zibal.ir/trustMe/riderex.ir')}
                style={({ pressed }) => [styles.trustCard, pressed && { opacity: 0.85 }]}
              >
                <Image
                  source={{ uri: 'https://zibal.ir/trust/assets/2.png' }}
                  style={styles.trustImg}
                  contentFit="contain"
                />
              </Pressable>
            </View>
          </View>
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  contactCard: {
    backgroundColor: '#EFE9E9',
    borderWidth: 1,
    borderColor: '#E0D6D6',
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.lg,
    shadowColor: '#17191D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 17,
  },
  rowBlock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  rowDivider: {
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#D6CACA',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: 'rgba(217, 4, 22, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(217, 4, 22, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    gap: 4,
  },
  infoTitle: {
    fontSize: 14,
  },
  phoneList: {
    gap: 2,
    alignItems: 'flex-end',
  },
  phoneText: {
    fontSize: 13,
    writingDirection: 'ltr',
  },
  inlineLink: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 6,
  },
  handleText: {
    fontSize: 13,
    writingDirection: 'ltr',
  },
  infoDesc: {
    fontSize: 13,
    lineHeight: 22,
  },
  socialsSection: {
    gap: spacing.md,
  },
  socialsTitle: {
    fontSize: 15,
  },
  socialPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  socialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(11, 13, 18, 0.88)',
    borderWidth: 1,
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' } as object)
      : {}),
  },
  socialPillText: {
    fontSize: 12,
  },
  trustSection: {
    gap: spacing.md,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  trustCard: {
    width: 88,
    height: 88,
    borderRadius: radii.lg,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(17, 19, 24, 0.10)',
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  trustImg: {
    width: '100%',
    height: '100%',
  },
});
