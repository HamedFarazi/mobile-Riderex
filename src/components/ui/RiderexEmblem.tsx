import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

interface RiderexEmblemProps {
  size?: number;
}

/**
 * Animated Riderex Emblem badge with crimson radial halo,
 * zoom-in glass reveal cycle, and diagonal sheen sweep.
 */
export function RiderexEmblem({ size = 56 }: RiderexEmblemProps) {
  const pulse = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;
  const sheen = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const useNative = Platform.OS !== 'web';
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
      ])
    );

    const revealLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(reveal, {
          toValue: 1,
          duration: 1800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(sheen, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: useNative,
        }),
        Animated.delay(3200),
        Animated.parallel([
          Animated.timing(reveal, {
            toValue: 0,
            duration: 500,
            easing: Easing.in(Easing.quad),
            useNativeDriver: useNative,
          }),
          Animated.timing(sheen, {
            toValue: 0,
            duration: 50,
            useNativeDriver: useNative,
          }),
        ]),
      ])
    );

    pulseLoop.start();
    revealLoop.start();
    return () => {
      pulseLoop.stop();
      revealLoop.stop();
    };
  }, [pulse, reveal, sheen]);

  const auraScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1.18, 1.48],
  });

  const auraOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.72],
  });

  const badgeScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1.03],
  });

  const logoScale = reveal.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [1.45, 0.96, 1],
  });

  const logoOpacity = reveal.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0.65, 1, 1],
  });

  const sheenTranslateX = sheen.interpolate({
    inputRange: [0, 1],
    outputRange: [-size * 1.45, size * 1.45],
  });

  const sheenOpacity = sheen.interpolate({
    inputRange: [0, 0.25, 0.75, 1],
    outputRange: [0, 0.85, 0.85, 0],
  });

  const wrapSize = Math.round(size * 1.32);
  const auraSize = Math.round(size * 1.75);
  const radius = Math.round(size * 0.24);

  return (
    <View style={[styles.wrap, { width: wrapSize, height: wrapSize }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.aura,
          {
            width: auraSize,
            height: auraSize,
            opacity: auraOpacity,
            transform: [{ scale: auraScale }],
          },
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="riderexEmblemAura" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#D90416" stopOpacity="0.88" />
              <Stop offset="70%" stopColor="#D90416" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="100" fill="url(#riderexEmblemAura)" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.box,
          {
            width: size,
            height: size,
            borderRadius: radius,
            transform: [{ scale: badgeScale }],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.logoHolder,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image
            source={require('../../../assets/riderex-emblem.jpg')}
            style={styles.img}
            contentFit="cover"
          />
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={[
            styles.sheenLayer,
            {
              opacity: sheenOpacity,
              transform: [{ translateX: sheenTranslateX }, { rotate: '24deg' }],
            },
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 40 100" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="emblemSheenGrad" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <Stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.34" />
                <Stop offset="65%" stopColor="#FF4D5A" stopOpacity="0.22" />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="40" height="100" fill="url(#emblemSheenGrad)" />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  aura: {
    position: 'absolute',
  },
  box: {
    backgroundColor: '#0B0D12',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...Platform.select({
      web: {
        boxShadow: '0 0 14px rgba(217, 4, 22, 0.45)',
      } as object,
      default: {
        shadowColor: '#D90416',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.55,
        shadowRadius: 8,
        elevation: 6,
      },
    }),
  },
  logoHolder: {
    width: '100%',
    height: '100%',
  },
  img: {
    width: '100%',
    height: '100%',
  },
  sheenLayer: {
    position: 'absolute',
    top: '-30%',
    bottom: '-30%',
    width: '55%',
  },
});
