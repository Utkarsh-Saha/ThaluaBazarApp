import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../../constants/theme';

export type CardVariant = 'default' | 'sage' | 'warm';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padded?: boolean;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Standardized surface card with subtle borders and minimal elevation.
 */
export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padded = true,
  elevated = false,
  style,
}) => {
  return (
    <View
      style={[
        styles.base,
        variant === 'default' && styles.variantDefault,
        variant === 'sage' && styles.variantSage,
        variant === 'warm' && styles.variantWarm,
        padded && styles.padded,
        elevated && SHADOWS.sm,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  variantDefault: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  variantSage: {
    backgroundColor: COLORS.softSage,
    borderColor: COLORS.successBorder,
  },
  variantWarm: {
    backgroundColor: COLORS.goldLight,
    borderColor: COLORS.warningBorder,
  },
  padded: {
    padding: SPACING.lg,
  },
});
