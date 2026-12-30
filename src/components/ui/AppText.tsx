import { Text, TextProps, StyleSheet } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

type FontWeightVariant = 'regular' | 'medium' | 'bold' | 'extraBold';

export interface AppTextProps extends TextProps {
  weight?: FontWeightVariant;
  color?: string;
}

export function AppText({ weight = 'regular', color = colors.textPrimary, style, ...rest }: AppTextProps) {
  return (
    <Text
      style={[
        styles.base,
        { fontFamily: fonts[weight], color },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    textAlign: 'left', // In forced RTL mode, 'left' maps to start (right edge)
    writingDirection: 'rtl',
  },
});
