import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Home, LayoutGrid, Box, ShoppingBag, User } from 'lucide-react-native';

import { cartApi } from '@/api/cart.api';
import { useAuthStore } from '@/stores/auth.store';
import { toPersianDigits } from '@/utils/format';
import { colors, fonts, radii } from '@/theme/tokens';

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      {children}
    </View>
  );
}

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
        tabBarActiveTintColor: colors.textOnPrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 66 + Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 8),
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 10),
        },
        tabBarLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 10,
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'خانه',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Home color={focused ? colors.textOnPrimary : color} size={19} strokeWidth={2.2} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'دسته‌ها',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <LayoutGrid color={focused ? colors.textOnPrimary : color} size={19} strokeWidth={2.2} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="showroom"
        options={{
          title: 'نمایشگاه ۳D',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Box color={focused ? colors.textOnPrimary : color} size={19} strokeWidth={2.2} />
            </TabIcon>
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
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <ShoppingBag color={focused ? colors.textOnPrimary : color} size={19} strokeWidth={2.2} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'پروفایل',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <User color={focused ? colors.textOnPrimary : color} size={19} strokeWidth={2.2} />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 38,
    height: 32,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
});
