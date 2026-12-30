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
const NOTCH_RADIUS = 26;
const NOTCH_WING = 8;
const NOTCH_DEPTH = 34;
const CIRCLE_SIZE = 48;
const TOP_OFFSET = 18;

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
  const halfSpan = NOTCH_RADIUS + NOTCH_WING;
  const maxSpan = Math.min(halfSpan, centerX - 4, width - centerX - 4);
  const leftEdge = centerX - maxSpan;
  const rightEdge = centerX + maxSpan;
  const rLeft = Math.min(12, Math.max(0, leftEdge - 2));
  const rRight = Math.min(12, Math.max(0, width - rightEdge - 2));
  const cOffset = maxSpan * 0.42;

  return [
    `M ${rLeft} 0`,
    `L ${leftEdge} 0`,
    `C ${leftEdge + cOffset} 0, ${centerX - NOTCH_RADIUS} ${NOTCH_DEPTH}, ${centerX} ${NOTCH_DEPTH}`,
    `C ${centerX + NOTCH_RADIUS} ${NOTCH_DEPTH}, ${rightEdge - cOffset} 0, ${rightEdge} 0`,
    `L ${width - rRight} 0`,
    rRight > 0 ? `Q ${width} 0 ${width} ${rRight}` : `L ${width} 0`,
    `L ${width} ${height}`,
    `L 0 ${height}`,
    rLeft > 0 ? `L 0 ${rLeft} Q 0 0 ${rLeft} 0` : `L 0 0`,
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

  const safeBottom = insets.bottom;
  const barTotalHeight = BAR_HEIGHT + safeBottom;
  const currentCenter = displayCenter || activeCenter;

  return (
    <View style={styles.outerWrap} pointerEvents="box-none">
      <View
        style={[styles.barContainer, { height: barTotalHeight + TOP_OFFSET }]}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      >
        {/* Curved Dark Bar Background */}
        {barWidth > 0 && currentCenter > 0 ? (
          <View style={[styles.svgWrap, { height: barTotalHeight }]} pointerEvents="none">
            <Svg width={barWidth} height={barTotalHeight}>
              <Path
                d={buildNotchPath(barWidth, barTotalHeight, currentCenter)}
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
        <View style={[styles.tabsRow, { height: barTotalHeight, paddingBottom: safeBottom }]}>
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
    backgroundColor: 'transparent',
  },
  barContainer: {
    justifyContent: 'flex-end',
    position: 'relative',
  },
  svgWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    ...(Platform.OS === 'web'
      ? ({ filter: 'drop-shadow(0px -4px 12px rgba(0, 0, 0, 0.22))' } as object)
      : {}),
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
