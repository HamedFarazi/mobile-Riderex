import { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { colors, fonts, radii, spacing } from '@/theme/tokens';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  ltr?: boolean;
  isPassword?: boolean;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  error,
  ltr = false,
  isPassword = false,
  containerStyle,
  style,
  ...rest
}: InputProps) {
  const [hidden, setHidden] = useState(isPassword);
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText weight="medium" color={colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputBox,
          focused && styles.inputBoxFocused,
          Boolean(error) && styles.inputBoxError,
        ]}
      >
        <TextInput
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[
            styles.input,
            ltr ? styles.ltrInput : styles.rtlInput,
            style,
          ]}
          {...rest}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            style={styles.eyeButton}
            hitSlop={8}
          >
            {hidden ? (
              <Eye color={colors.textMuted} size={18} />
            ) : (
              <EyeOff color={colors.textMuted} size={18} />
            )}
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <AppText color={colors.danger} style={styles.errorText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  label: {
    fontSize: 13,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    height: 50,
    paddingHorizontal: spacing.md,
  },
  inputBoxFocused: {
    borderColor: colors.primary,
  },
  inputBoxError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontSize: 15,
    height: '100%',
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as object) : {}),
  },
  rtlInput: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  ltrInput: {
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  eyeButton: {
    padding: spacing.xs,
  },
  errorText: {
    fontSize: 12,
  },
});
