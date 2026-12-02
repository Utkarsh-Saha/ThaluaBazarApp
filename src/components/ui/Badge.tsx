import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { COLORS, FONT_FAMILY, RADIUS } from '../../constants/theme';

export type BadgeVariant = 'promo' | 'info' | 'verified' | 'leaf' | 'neutral' | 'error';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * Standardized status, promotion, and info badge.
 */
export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'info',
  size = 'sm',
  icon,
  style,
  textStyle,
}) => {
  return (
    <View
      style={[
        styles.base,
        size === 'sm' ? styles.sizeSm : styles.sizeMd,
        styles[`variant_${variant}`],
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.textBase,
          size === 'sm' ? styles.textSm : styles.textMd,
          styles[`text_${variant}`],
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: RADIUS.pill,
    gap: 4,
  },
  sizeSm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  sizeMd: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  variant_promo: {
    backgroundColor: COLORS.gold,
  },
  variant_info: {
    backgroundColor: COLORS.softSage,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  variant_verified: {
    backgroundColor: COLORS.primary,
  },
  variant_leaf: {
    backgroundColor: COLORS.freshLeaf,
  },
  variant_neutral: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  variant_error: {
    backgroundColor: COLORS.errorLight,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
  },
  textBase: {
    fontWeight: '700',
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  textSm: {
    fontSize: 10,
    lineHeight: 14,
  },
  textMd: {
    fontSize: 12,
    lineHeight: 16,
  },
  text_promo: {
    color: COLORS.textInverse,
  },
  text_info: {
    color: COLORS.primary,
  },
  text_verified: {
    color: COLORS.textInverse,
  },
  text_leaf: {
    color: COLORS.textInverse,
  },
  text_neutral: {
    color: COLORS.textSecondary,
  },
  text_error: {
    color: COLORS.error,
  },
});
