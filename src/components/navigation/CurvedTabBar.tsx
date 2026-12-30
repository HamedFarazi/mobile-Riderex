import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Box, Home, LayoutGrid, ShoppingBag, User } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts, spacing } from '@/theme/tokens';
import { toPersianDigits } from '@/utils/format';

const BAR_HEIGHT = 64;
const NOTCH_RADIUS = 30;
const NOTCH_DEPTH = 30;
const CIRCLE_SIZE = 50;
const TOP_OFFSET = 20;

interface CurvedTabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string; params?: object }>;
  };
  descriptors: Record<
    string,
    {
      options: {
        title?: string;
        tabBarLabel?: string | ((props: any) => React.ReactNode);
      };
    }
  >;
  emitter: {
    emit: (options: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab: (routeKey: string) => void;
  cartCount?: number;
}

function buildNotchPath(width: number, height: number, centerX: number): string {
  const r = 24;
  const nr = NOTCH_RADIUS;
  const d = NOTCH_DEPTH;
  const leftEdge = Math.max(r + 4, centerX - nr - 14);
  const rightEdge = Math.min(width - r - 4, centerX + nr + 14);

  return [
    `M ${r} 0`,
    `L ${leftEdge} 0`,
    `C ${leftEdge + 14} 0, ${centerX - nr} ${d}, ${centerX} ${d}`,
    `C ${centerX + nr} ${d}, ${rightEdge - 14} 0, ${rightEdge} 0`,
    `L ${width - r} 0`,
    `Q ${width} 0 ${width} ${r}`,
    `L ${width} ${height - r}`,
    `Q ${width} ${height} ${width - r} ${height}`,
    `L ${r} ${height}`,
    `Q 0 ${height} 0 ${height - r}`,
    `L 0 ${r}`,
    `Q 0 0 ${r} 0`,
    'Z',
  ].join(' ');
}

function getTabIcon(routeName: string, active: boolean) {
  const color = active ? '#FFFFFF' : '#7C8599';
  const size = active ? 22 : 20;
  const strokeWidth = active ? 2.3 : 1.9;

  switch (routeName) {
    case 'index':
      return <Home color={color} size={size} strokeWidth={strokeWidth} />;
    case 'categories':
      return <LayoutGrid color={color} size={size} strokeWidth={strokeWidth} />;
    case 'showroom':
      return <Box color={color} size={size} strokeWidth={strokeWidth} />;
    case 'cart':
      return <ShoppingBag color={color} size={size} strokeWidth={strokeWidth} />;
    case 'profile':
      return <User color={color} size={size} strokeWidth={strokeWidth} />;
    default:
      return <Home color={color} size={size} strokeWidth={strokeWidth} />;
  }
}

export function CurvedTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  cartCount = 0,
}: CurvedTabBarProps) {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const [tabCenters, setTabCenters] = useState<Record<number, number>>({});
  const animCenter = useRef(new Animated.Value(0)).current;
  const hasInitialized = useRef(false);

  const activeCenter =
    tabCenters[state.index] ??
    (barWidth > 0 ? (barWidth / state.routes.length) * (state.index + 0.5) : 0);

  const [displayCenter, setDisplayCenter] = useState(0);

  useEffect(() => {
    const id = animCenter.addListener(({ value }) => {
      setDisplayCenter(value);
    });
    return () => animCenter.removeListener(id);
  }, [animCenter]);

  useEffect(() => {
    if (activeCenter <= 0) return;
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      animCenter.setValue(activeCenter);
      setDisplayCenter(activeCenter);
      return;
    }
    Animated.spring(animCenter, {
      toValue: activeCenter,
      useNativeDriver: false,
      tension: 110,
      friction: 14,
    }).start();
  }, [activeCenter, animCenter]);

  const handleTabLayout = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    const center = x + width / 2;
    setTabCenters((prev) => (prev[index] === center ? prev : { ...prev, [index]: center }));
  };

  const bottomPad = Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 10);
  const currentCenter = displayCenter || activeCenter;

  return (
    <View style={[styles.outerWrap, { paddingBottom: bottomPad }]} pointerEvents="box-none">
      <View
        style={styles.barContainer}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      >
        {/* Curved Dark Bar Background */}
        {barWidth > 0 && currentCenter > 0 ? (
          <View style={styles.svgWrap} pointerEvents="none">
            <Svg width={barWidth} height={BAR_HEIGHT}>
              <Path
                d={buildNotchPath(barWidth, BAR_HEIGHT, currentCenter)}
                fill="#161B26"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={1}
              />
            </Svg>
          </View>
        ) : null}

        {/* Floating Active Circle */}
        {currentCenter > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.floatingCircle,
              {
                left: Animated.subtract(animCenter, CIRCLE_SIZE / 2),
              },
            ]}
          >
            {getTabIcon(state.routes[state.index]?.name ?? 'index', true)}
          </Animated.View>
        ) : null}

        {/* Tab Buttons */}
        <View style={styles.tabsRow}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const label =
              typeof options.tabBarLabel === 'string'
                ? options.tabBarLabel
                : options.title ?? route.name;

            const onPress = () => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            };

            const showBadge = route.name === 'cart' && cartCount > 0;

            return (
              <Pressable
                key={route.key}
                onLayout={handleTabLayout(index)}
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                style={styles.tabBtn}
              >
                <View style={styles.iconSlot}>
                  {!isFocused ? getTabIcon(route.name, false) : null}
                  {showBadge ? (
                    <View style={[styles.badge, isFocused && styles.badgeActive]}>
                      <AppText weight="bold" style={styles.badgeText}>
                        {toPersianDigits(cartCount)}
                      </AppText>
                    </View>
                  ) : null}
                </View>

                <AppText
                  weight={isFocused ? 'bold' : 'medium'}
                  numberOfLines={1}
                  style={[styles.label, isFocused && styles.labelActive]}
                >
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    backgroundColor: 'transparent',
  },
  barContainer: {
    height: BAR_HEIGHT + TOP_OFFSET,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  svgWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: BAR_HEIGHT,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 14,
  },
  floatingCircle: {
    position: 'absolute',
    top: 0,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.55,
    shadowRadius: 12,
    elevation: 16,
    zIndex: 4,
  },
  tabsRow: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 9,
  },
  iconSlot: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: '#7C8599',
    marginTop: 4,
  },
  labelActive: {
    fontFamily: fonts.bold,
    color: '#FFFFFF',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -12,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeActive: {
    top: -22,
    right: -20,
    borderWidth: 1.5,
    borderColor: '#161B26',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
  },
});
