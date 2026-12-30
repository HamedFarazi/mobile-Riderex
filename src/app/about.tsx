import { ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient as SvgLinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Box, Headphones, ShieldCheck, Truck } from 'lucide-react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { KineticClothFlag } from '@/components/ui/KineticClothFlag';
import { resolveMediaUrl } from '@/utils/media';
import { colors, radii, spacing } from '@/theme/tokens';

const HIGHLIGHTS = [
  {
    Icon: ShieldCheck,
    title: 'ضمانت اصالت و کیفیت',
    desc: 'تمامی قطعات و تجهیزات رایدرکس با تضمین اصالت و بررسی تخصصی عرضه می‌شوند.',
  },
  {
    Icon: Box,
    title: 'نمایشگاه سه‌بعدی نصب',
    desc: 'قبل از خرید می‌توانید نحوه قرارگیری قطعات را به‌صورت سه‌بعدی روی مدل موتور بررسی کنید.',
  },
  {
    Icon: Truck,
    title: 'ارسال سریع به سراسر کشور',
    desc: 'بسته‌بندی ایمن و ارسال سریع سفارش‌ها به تمام شهرهای ایران.',
  },
  {
    Icon: Headphones,
    title: 'مشاوره و پشتیبانی تخصصی',
    desc: 'تیم رایدرکس برای انتخاب قطعه مناسب مدل موتورسیکلت شما همراهتان است.',
  },
];

export default function AboutScreen() {
  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader title="درباره رایدرکس" />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Brand Story Card */}
        <View style={styles.brandCard}>
          <Image
            source={{ uri: resolveMediaUrl('/images/brand-story-dark-bg.jpg') ?? undefined }}
            style={styles.brandBgImg}
            contentFit="cover"
          />
          <View style={styles.brandRadialOverlay} pointerEvents="none">
            <Svg width="100%" height="100%" preserveAspectRatio="none">
              <Defs>
                <RadialGradient id="aboutBrandOverlay" cx="50%" cy="50%" r="70%">
                  <Stop offset="0%" stopColor="#0A0B0E" stopOpacity="0.72" />
                  <Stop offset="60%" stopColor="#0A0B0E" stopOpacity="0.38" />
                  <Stop offset="100%" stopColor="#0A0B0E" stopOpacity="0.28" />
                </RadialGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#aboutBrandOverlay)" />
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
                  <SvgLinearGradient id="aboutLineL" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0%" stopColor="#D90416" stopOpacity="0" />
                    <Stop offset="100%" stopColor="#D90416" stopOpacity="1" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width="44" height="2" fill="url(#aboutLineL)" />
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
                  <SvgLinearGradient id="aboutLineR" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0%" stopColor="#D90416" stopOpacity="1" />
                    <Stop offset="100%" stopColor="#D90416" stopOpacity="0" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width="44" height="2" fill="url(#aboutLineR)" />
              </Svg>
            </View>

            <AppText color="#E2E8F0" style={styles.brandMission}>
              هر موتورسوار شایسته دسترسی به قطعات باکیفیت، اصیل و قابل اعتماد است. چون پشت هر
              سواری مطمئن، انتخاب درست قطعات قرار دارد.
            </AppText>

            <View style={styles.brandPill}>
              <AppText weight="bold" color="#FF4D5A" style={styles.brandPillText}>
                RIDE WITH CONFIDENCE.
              </AppText>
            </View>
          </View>
        </View>

        {/* Our Story Section (مسیر ما / داستان ما) */}
        <View style={styles.storyCard}>
          <AppText weight="bold" color={colors.primary} style={styles.storyKicker}>
            مسیر ما
          </AppText>
          <AppText weight="extraBold" style={styles.storyHeading}>
            داستان ما
          </AppText>
          <AppText color="#334155" style={styles.storyLead}>
            رایدرکس با هدف تامین و توزیع قطعات یدکی باکیفیت و اورجینال موتورسیکلت تاسیس شد تا
            موتورسواران بتوانند به راحتی به قطعات استاندارد دسترسی داشته باشند.
          </AppText>
          <AppText color="#475569" style={styles.storyBody}>
            هدف ما فراهم کردن قطعات اورجینال، خدمات پس از فروش و مشاوره فنی به مشتریان است.
          </AppText>
          <AppText color="#475569" style={styles.storyBodyLast}>
            تیم ما متشکل از تامین‌کنندگان و تکنسین‌های باتجربه است که در انتخاب و تعمیر قطعات
            همراه شما خواهند بود.
          </AppText>
        </View>

        {/* Brand Name Story Section (هویت برند / داستان نام RideRex) */}
        <View style={styles.identityCard}>
          <View style={styles.identityHeader}>
            <View style={styles.identityBadgeRow}>
              <Svg width={44} height={2}>
                <Defs>
                  <SvgLinearGradient id="idLineL" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0%" stopColor="#D90416" stopOpacity="0" />
                    <Stop offset="100%" stopColor="#D90416" stopOpacity="0.6" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width="44" height="2" fill="url(#idLineL)" />
              </Svg>
              <View style={styles.identityPill}>
                <View style={styles.identityDot} />
                <AppText weight="bold" color="#1E293B" style={styles.identityPillText}>
                  هویت برند
                </AppText>
              </View>
              <Svg width={44} height={2}>
                <Defs>
                  <SvgLinearGradient id="idLineR" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0%" stopColor="#D90416" stopOpacity="0.6" />
                    <Stop offset="100%" stopColor="#D90416" stopOpacity="0" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width="44" height="2" fill="url(#idLineR)" />
              </Svg>
            </View>

            <View style={styles.identityTitleRow}>
              <AppText weight="extraBold" color="#0F172A" style={styles.identityTitle}>
                داستان نام{' '}
              </AppText>
              <View style={styles.identityWordmark}>
                <AppText weight="extraBold" color="#0F172A" style={styles.identityTitle}>
                  Ride
                </AppText>
                <AppText weight="extraBold" color={colors.primary} style={styles.identityTitle}>
                  Rex
                </AppText>
              </View>
            </View>

            <AppText weight="extraBold" color="#0F172A" style={styles.identitySub}>
              حرکت، با قدرت معنا پیدا می‌کند.
            </AppText>
            <AppText color="#64748B" style={styles.identityDesc}>
              نام RideRex از ترکیب دو مفهوم شکل گرفته است؛ دو مفهومی که در کنار هم هویت برند ما را
              می‌سازند.
            </AppText>
          </View>

          <KineticClothFlag />

          <View style={styles.identityDuoRow}>
            <View style={styles.identityConceptBox}>
              <AppText weight="extraBold" color="#0F172A" style={styles.conceptWord}>
                RIDE
              </AppText>
              <AppText color="#475569" style={styles.conceptDesc}>
                حرکت، آزادی و مسیرهای مطمئن برای هر موتورسوار
              </AppText>
            </View>
            <View style={[styles.identityConceptBox, styles.identityConceptBoxRed]}>
              <AppText weight="extraBold" color={colors.primary} style={styles.conceptWord}>
                REX
              </AppText>
              <AppText color="#475569" style={styles.conceptDesc}>
                قدرت، برتری و کیفیت اصیل قطعات بدون مصالحه
              </AppText>
            </View>
          </View>
        </View>

        {/* Highlights */}
        <View style={styles.highlightsGrid}>
          {HIGHLIGHTS.map((item) => {
            const IconComp = item.Icon;
            return (
              <View key={item.title} style={styles.highlightCard}>
                <View style={styles.highlightIcon}>
                  <IconComp color={colors.primary} size={20} />
                </View>
                <View style={styles.highlightBody}>
                  <AppText weight="bold" style={styles.highlightTitle}>
                    {item.title}
                  </AppText>
                  <AppText color={colors.textSecondary} style={styles.highlightDesc}>
                    {item.desc}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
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
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
    borderRadius: radii.xl,
    padding: spacing.xl,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  storyKicker: {
    fontSize: 12,
    marginBottom: 4,
  },
  storyHeading: {
    fontSize: 22,
    marginBottom: spacing.md,
  },
  storyLead: {
    fontSize: 14,
    lineHeight: 25,
    marginBottom: spacing.md,
  },
  storyBody: {
    fontSize: 13,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  storyBodyLast: {
    fontSize: 13,
    lineHeight: 24,
  },
  identityCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.95)',
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: spacing.lg,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 4,
  },
  identityHeader: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  identityBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  identityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  identityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  identityPillText: {
    fontSize: 11,
  },
  identityTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  identityWordmark: {
    flexDirection: 'row',
    alignItems: 'center',
    writingDirection: 'ltr',
  },
  identityTitle: {
    fontSize: 22,
  },
  identitySub: {
    fontSize: 15,
    textAlign: 'center',
  },
  identityDesc: {
    fontSize: 12,
    lineHeight: 21,
    textAlign: 'center',
  },
  identityDuoRow: {
    flexDirection: 'row-reverse',
    gap: spacing.md,
  },
  identityConceptBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 6,
    alignItems: 'center',
  },
  identityConceptBoxRed: {
    backgroundColor: 'rgba(217, 4, 22, 0.04)',
    borderColor: 'rgba(217, 4, 22, 0.22)',
  },
  conceptWord: {
    fontSize: 16,
    letterSpacing: 1.5,
  },
  conceptDesc: {
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
  },
  highlightsGrid: {
    gap: spacing.md,
  },
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  highlightIcon: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightBody: {
    flex: 1,
    gap: 4,
  },
  highlightTitle: {
    fontSize: 14,
  },
  highlightDesc: {
    fontSize: 12,
    lineHeight: 20,
  },
});
