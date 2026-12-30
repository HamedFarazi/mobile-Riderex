import { Tabs } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { cartApi } from '@/api/cart.api';
import { CurvedTabBar } from '@/components/navigation/CurvedTabBar';
import { useAuthStore } from '@/stores/auth.store';

export default function TabsLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
    enabled: isAuthenticated,
  });

  const cartCount = isAuthenticated ? (cartQuery.data?.itemCount ?? 0) : 0;

  return (
    <Tabs
      tabBar={(props) => <CurvedTabBar {...props} cartCount={cartCount} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'خانه' }} />
      <Tabs.Screen name="categories" options={{ title: 'دسته‌ها' }} />
      <Tabs.Screen name="showroom" options={{ title: 'نمایشگاه ۳D' }} />
      <Tabs.Screen name="cart" options={{ title: 'سبد خرید' }} />
      <Tabs.Screen name="profile" options={{ title: 'پروفایل' }} />
    </Tabs>
  );
}
