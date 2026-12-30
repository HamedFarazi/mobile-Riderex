import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';
import { colors } from '@/theme/tokens';

interface DiagonalBackdropProps {
  variant?: 'home' | 'product';
}

/**
 * Renders the signature diagonal Riderex red accent shape behind dark surfaces,
 * matching the Figma design system's angled geometric backdrop.
 */
export function DiagonalBackdrop({ variant = 'home' }: DiagonalBackdropProps) {
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 390 600" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="riderexDiag" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primaryLight} stopOpacity="0.92" />
            <Stop offset="1" stopColor={colors.primary} stopOpacity="0.95" />
          </LinearGradient>
        </Defs>
        {variant === 'home' ? (
          <Polygon points="290,140 390,90 390,560 40,560" fill="url(#riderexDiag)" />
        ) : (
          <Polygon points="220,0 390,0 390,460 70,460" fill="url(#riderexDiag)" />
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
