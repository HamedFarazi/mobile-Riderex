import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient as SvgLinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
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
  const neshanUrl =
    socials.find((s) => s.key === 'neshan')?.url ||
    'https://neshan.org/maps/share/sbQUKiIxuxqj';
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
          {/* Brand Story Hero Card (from riderex.ir) */}
          <View style={styles.brandCard}>
            <Image
              source={{ uri: resolveMediaUrl('/images/brand-story-dark-bg.jpg') ?? undefined }}
              style={styles.brandBgImg}
              contentFit="cover"
            />
            <View style={styles.brandRadialOverlay} pointerEvents="none">
              <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                  <RadialGradient id="brandOverlay" cx="50%" cy="50%" r="70%">
                    <Stop offset="0%" stopColor="#0A0B0E" stopOpacity="0.72" />
                    <Stop offset="60%" stopColor="#0A0B0E" stopOpacity="0.38" />
                    <Stop offset="100%" stopColor="#0A0B0E" stopOpacity="0.28" />
                  </RadialGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#brandOverlay)" />
              </Svg>
            </View>

            <View style={styles.brandContent}>
              <View style={styles.brandWordmarkRow}>
                <AppText weight="extraBold" color="#FFFFFF" style={styles.brandWordmark}>
                  RIDE
                </AppText>
                <AppText weight="extraBold" color={colors.primary} style={styles.brandWordmark}>
                  REX
                </AppText>
              </View>

              <View style={styles.brandTaglineRow}>
                <Svg width={44} height={2}>
                  <Defs>
                    <SvgLinearGradient id="lineL" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0%" stopColor="#D90416" stopOpacity="0" />
                      <Stop offset="100%" stopColor="#D90416" stopOpacity="1" />
                    </SvgLinearGradient>
                  </Defs>
                  <Rect width="44" height="2" fill="url(#lineL)" />
                </Svg>
                <AppText weight="extraBold" color="#FFFFFF" style={styles.brandTaglineText}>
                  <AppText weight="extraBold" color={colors.primary} style={styles.brandTaglineText}>
                    |{' '}
                  </AppText>
                  قدرت در مسیر
                  <AppText weight="extraBold" color={colors.primary} style={styles.brandTaglineText}>
                    {' '}|
                  </AppText>
                </AppText>
                <Svg width={44} height={2}>
                  <Defs>
                    <SvgLinearGradient id="lineR" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0%" stopColor="#D90416" stopOpacity="1" />
                      <Stop offset="100%" stopColor="#D90416" stopOpacity="0" />
                    </SvgLinearGradient>
                  </Defs>
                  <Rect width="44" height="2" fill="url(#lineR)" />
                </Svg>
              </View>

              <AppText color="#E2E8F0" style={styles.brandMission}>
                هر موتورسوار شایسته دسترسی به قطعات باکیفیت، اصیل و قابل اعتماد است. چون پشت هر
                سواری مطمئن، انتخاب درست قطعات قرار دارد.
              </AppText>

              <View style={styles.brandPillRow}>
                <View style={styles.brandPill}>
                  <AppText weight="bold" color="#FF4D5A" style={styles.brandPillText}>
                    RIDE WITH CONFIDENCE.
                  </AppText>
                </View>
              </View>
            </View>
          </View>

          {/* Contact Information Card (Warm Riderex Light Card matching website) */}
          <View style={styles.contactCard}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderAccent} />
              <AppText weight="bold" color="#17191E" style={styles.cardTitle}>
                اطلاعات تماس
              </AppText>
            </View>

            {phones.length > 0 ? (
              <View style={styles.rowBlock}>
                <View style={styles.iconBox}>
                  <Phone color={colors.primary} size={18} />
                </View>
                <View style={styles.infoCol}>
                  <AppText weight="bold" color="#17191E" style={styles.infoTitle}>
                    تلفن پشتیبانی و فروش
                  </AppText>
                  <View style={styles.phoneChipsRow}>
                    {phones.map((num) => (
                      <Pressable
                        key={num}
                        onPress={() => Linking.openURL(`tel:${num}`)}
                        style={({ pressed }) => [styles.phoneChip, pressed && { opacity: 0.78 }]}
                      >
                        <Phone color={colors.primary} size={12} />
                        <AppText weight="bold" color="#17191E" style={styles.phoneText}>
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
                    style={({ pressed }) => [styles.phoneChip, pressed && { opacity: 0.78 }]}
                  >
                    <ExternalLink color={colors.primary} size={12} />
                    <AppText weight="bold" color="#17191E" style={styles.handleText}>
                      @riderex.ir
                    </AppText>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {contact?.address ? (
              <Pressable
                onPress={() => Linking.openURL(neshanUrl)}
                style={({ pressed }) => [
                  styles.rowBlock,
                  styles.rowDivider,
                  pressed && { opacity: 0.78 },
                ]}
              >
                <View style={styles.iconBox}>
                  <MapPin color={colors.primary} size={18} />
                </View>
                <View style={styles.infoCol}>
                  <View style={styles.addressHeaderRow}>
                    <AppText weight="bold" color="#17191E" style={styles.infoTitle}>
                      آدرس فروشگاه
                    </AppText>
                    <View style={styles.mapBadge}>
                      <ExternalLink color={colors.primary} size={11} />
                      <AppText weight="bold" color={colors.primary} style={styles.mapBadgeText}>
                        مسیریابی
                      </AppText>
                    </View>
                  </View>
                  <AppText color="#737782" style={styles.infoDesc}>
                    {contact.address}
                  </AppText>
                </View>
              </Pressable>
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

          {/* Dark Glass Social Grid (2-column uniform) */}
          {socials.length > 0 ? (
            <View style={styles.socialsSection}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderAccent} />
                <AppText weight="bold" style={styles.socialsTitle}>
                  شبکه‌های اجتماعی
                </AppText>
              </View>
              <View style={styles.socialGrid}>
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
                        styles.socialCard,
                        { borderColor: visual.border },
                        pressed && { opacity: 0.84, transform: [{ scale: 0.98 }] },
                      ]}
                    >
                      <View style={styles.socialCardLeft}>
                        <View
                          style={[
                            styles.socialIconBadge,
                            { backgroundColor: `${visual.color}1F`, borderColor: `${visual.color}4D` },
                          ]}
                        >
                          <IconComp color={visual.color} size={16} />
                        </View>
                        <AppText weight="bold" color="#F3F4F6" style={styles.socialPillText} numberOfLines={1}>
                          {title}
                        </AppText>
                      </View>
                      <ExternalLink color="rgba(255,255,255,0.45)" size={13} />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Trust Seals (eNamad & Zibal - Full-width 2-column symmetric cards) */}
          <View style={styles.trustSection}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderAccent} />
              <AppText weight="bold" style={styles.socialsTitle}>
                نمادهای اعتماد و پرداخت
              </AppText>
            </View>
            <View style={styles.trustRow}>
              <Pressable
                onPress={() =>
                  Linking.openURL(
                    'https://trustseal.enamad.ir/?id=9131650&Code=W0mD8o9HSJzrMgs11Ae56g0a3PWatP6V'
                  )
                }
                style={({ pressed }) => [styles.trustCard, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.trustImgBox}>
                  <Image
                    source={{ uri: resolveMediaUrl('/images/enamad-logo.png') ?? undefined }}
                    style={styles.trustImg}
                    contentFit="contain"
                  />
                </View>
                <AppText weight="bold" color="#17191E" style={styles.trustLabel}>
                  اینماد (اعتماد الکترونیکی)
                </AppText>
              </Pressable>

              <Pressable
                onPress={() => Linking.openURL('https://gateway.zibal.ir/trustMe/riderex.ir')}
                style={({ pressed }) => [styles.trustCard, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.trustImgBox}>
                  <Image
                    source={{ uri: 'https://zibal.ir/trust/assets/2.png' }}
                    style={styles.trustImg}
                    contentFit="contain"
                  />
                </View>
                <AppText weight="bold" color="#17191E" style={styles.trustLabel}>
                  درگاه پرداخت امن زیبال
                </AppText>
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
  brandCard: {
    borderRadius: radii.xl,
    backgroundColor: '#0A0B0E',
    overflow: 'hidden',
    position: 'relative',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    shadowColor: '#0A0B0E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    elevation: 8,
  },
  brandBgImg: {
    ...StyleSheet.absoluteFill,
    opacity: 0.95,
  },
  brandRadialOverlay: {
    ...StyleSheet.absoluteFill,
  },
  brandContent: {
    alignItems: 'center',
    gap: spacing.md,
    zIndex: 2,
  },
  brandWordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandWordmark: {
    fontSize: 30,
    fontStyle: 'italic',
    letterSpacing: -1,
    lineHeight: 34,
  },
  brandTaglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandTaglineText: {
    fontSize: 14,
  },
  brandMission: {
    fontSize: 12,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 320,
  },
  brandPillRow: {
    paddingTop: 2,
  },
  brandPill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(217, 4, 22, 0.8)',
    backgroundColor: 'rgba(10, 11, 14, 0.65)',
  },
  brandPillText: {
    fontSize: 10,
    letterSpacing: 1.8,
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardHeaderAccent: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: colors.primary,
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
    gap: 6,
    alignItems: 'flex-start',
  },
  infoTitle: {
    fontSize: 14,
  },
  phoneChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  phoneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(217, 4, 22, 0.22)',
  },
  phoneText: {
    fontSize: 12,
    writingDirection: 'ltr',
  },
  handleText: {
    fontSize: 12,
    writingDirection: 'ltr',
  },
  infoDesc: {
    fontSize: 13,
    lineHeight: 22,
  },
  addressHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  mapBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(217, 4, 22, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(217, 4, 22, 0.25)',
  },
  mapBadgeText: {
    fontSize: 10,
  },
  socialsSection: {
    gap: spacing.md,
  },
  socialsTitle: {
    fontSize: 16,
  },
  socialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  socialCard: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: radii.lg,
    backgroundColor: '#0E1118',
    borderWidth: 1,
    shadowColor: '#0B0D12',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
  },
  socialCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  socialIconBadge: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialPillText: {
    fontSize: 12,
    flexShrink: 1,
  },
  trustSection: {
    gap: spacing.md,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  trustCard: {
    flex: 1,
    borderRadius: radii.xl,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(17, 19, 24, 0.10)',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  trustImgBox: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustImg: {
    width: '100%',
    height: '100%',
  },
  trustLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
});
