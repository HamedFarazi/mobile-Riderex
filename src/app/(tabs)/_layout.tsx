import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Home, LayoutGrid, Box, ShoppingBag, User } from 'lucide-react-native';

import { cartApi } from '@/api/cart.api';
import { useAuthStore } from '@/stores/auth.store';
import { toPersianDigits } from '@/utils/format';
import { colors, fonts } from '@/theme/tokens';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
    enabled: isAuthenticated,
  });

  const cartCount = isAuthenticated ? (cartQuery.data?.itemCount ?? 0) : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 62 + Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 8),
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 10),
        },
        tabBarLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 11,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'خانه',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'دسته‌بندی‌ها',
          tabBarIcon: ({ color, size }) => <LayoutGrid color={color} size={size} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="showroom"
        options={{
          title: 'نمایشگاه ۳D',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.showroomBadge, focused && styles.showroomBadgeActive]}>
              <Box color={focused ? colors.textOnPrimary : color} size={20} strokeWidth={2.2} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'سبد خرید',
          tabBarBadge: cartCount > 0 ? toPersianDigits(cartCount) : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.textOnPrimary,
            fontFamily: fonts.bold,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size }) => <ShoppingBag color={color} size={size} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'پروفایل',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} strokeWidth={2.1} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  showroomBadge: {
    width: 34,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceHighlight,
  },
  showroomBadgeActive: {
    backgroundColor: colors.primary,
  },
});
