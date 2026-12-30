import { Platform, Text, TextProps, StyleSheet } from 'react-native';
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
    textAlign: Platform.OS === 'web' ? 'right' : 'left',
    writingDirection: 'rtl',
  },
});
