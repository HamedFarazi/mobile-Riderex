import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';
import { colors } from '@/theme/tokens';

interface DiagonalBackdropProps {
  variant?: 'home' | 'product';
}

/**
 * Renders a subtle, moody diagonal Riderex crimson accent across the full height
 * of the screen, giving depth without overpowering foreground content.
 */
export function DiagonalBackdrop({ variant = 'home' }: DiagonalBackdropProps) {
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 390 600" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="riderexDiag" x1="1" y1="0" x2="0.15" y2="1">
            <Stop offset="0" stopColor={colors.primaryLight} stopOpacity="0.28" />
            <Stop offset="0.55" stopColor={colors.primary} stopOpacity="0.14" />
            <Stop offset="1" stopColor="#5C0009" stopOpacity="0.04" />
          </LinearGradient>
        </Defs>
        {variant === 'home' ? (
          <Polygon points="300,110 390,65 390,600 15,600" fill="url(#riderexDiag)" />
        ) : (
          <Polygon points="235,0 390,0 390,600 45,600" fill="url(#riderexDiag)" />
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
});
