import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { COLORS, RADIUS, SHADOWS, TYPOGRAPHY } from '../../constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outlined' | 'leaf' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  activeOpacity?: number;
}

/**
 * Standardized Thaluwa Bazar button following the Forest Green / Soft Sage / Pure White palette.
 */
export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  style,
  textStyle,
  activeOpacity = 0.85,
}) => {
  const isDisabled = disabled || loading;

  const containerStyle = [
    styles.base,
    styles[`size_${size}`],
    styles[`variant_${variant}`],
    fullWidth && styles.fullWidth,
    isDisabled && styles.disabled,
    style,
  ];

  const labelStyle = [
    styles.textBase,
    styles[`textSize_${size}`],
    styles[`textVariant_${variant}`],
    isDisabled && styles.disabledText,
    textStyle,
  ];

  const spinnerColor =
    variant === 'primary' || variant === 'leaf' ? COLORS.textInverse : COLORS.primary;

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={activeOpacity}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon}
          <Text style={labelStyle} numberOfLines={1}>
            {title}
          </Text>
          {rightIcon}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  size_sm: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  size_md: {
    minHeight: 46,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  size_lg: {
    minHeight: 52,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
  },
  variant_primary: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.sm,
  },
  variant_secondary: {
    backgroundColor: COLORS.softSage,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  variant_outlined: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  variant_leaf: {
    backgroundColor: COLORS.freshLeaf,
    ...SHADOWS.sm,
  },
  variant_ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    backgroundColor: COLORS.surfaceTint,
    borderColor: COLORS.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  textBase: {
    ...TYPOGRAPHY.button,
  },
  textSize_sm: {
    fontSize: 13,
    lineHeight: 18,
  },
  textSize_md: {
    fontSize: 14,
    lineHeight: 20,
  },
  textSize_lg: {
    fontSize: 16,
    lineHeight: 22,
  },
  textVariant_primary: {
    color: COLORS.textInverse,
  },
  textVariant_secondary: {
    color: COLORS.primary,
  },
  textVariant_outlined: {
    color: COLORS.text,
  },
  textVariant_leaf: {
    color: COLORS.textInverse,
  },
  textVariant_ghost: {
    color: COLORS.primary,
  },
  disabledText: {
    color: COLORS.textSecondary,
  },
});
