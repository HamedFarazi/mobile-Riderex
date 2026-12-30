import { ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient as SvgLinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Box, Headphones, ShieldCheck, Truck } from 'lucide-react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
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
