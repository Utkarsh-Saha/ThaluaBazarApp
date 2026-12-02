import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SHADOWS, TYPOGRAPHY } from '../../constants/theme';
import { Button } from './Button';
import { GamusaDivider, VillageMarketIllustration } from './CulturalMotifs';

interface EmptyStateProps {
  illustration?: 'market' | 'none';
  icon?: React.ReactNode;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
  secondaryCtaLabel?: string;
  onSecondaryCtaPress?: () => void;
  showGamusaAccent?: boolean;
}

/**
 * Standardized empty and error state card with optional Assamese market illustration.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  illustration = 'none',
  icon,
  title,
  subtitle,
  ctaLabel,
  onCtaPress,
  secondaryCtaLabel,
  onSecondaryCtaPress,
  showGamusaAccent = false,
}) => {
  return (
    <View style={styles.card}>
      {illustration === 'market' ? (
        <View style={styles.illustrationWrap}>
          <VillageMarketIllustration />
        </View>
      ) : icon ? (
        <View style={styles.iconCircle}>{icon}</View>
      ) : null}

      {showGamusaAccent ? (
        <View style={styles.dividerWrap}>
          <GamusaDivider width={110} />
        </View>
      ) : null}

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      {(ctaLabel && onCtaPress) || (secondaryCtaLabel && onSecondaryCtaPress) ? (
        <View style={styles.actions}>
          {ctaLabel && onCtaPress ? (
            <Button title={ctaLabel} onPress={onCtaPress} variant="primary" size="md" />
          ) : null}
          {secondaryCtaLabel && onSecondaryCtaPress ? (
            <Button
              title={secondaryCtaLabel}
              onPress={onSecondaryCtaPress}
              variant="outlined"
              size="md"
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 24,
    paddingVertical: 28,
    marginHorizontal: 16,
    marginTop: 12,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  illustrationWrap: {
    marginBottom: 10,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.softSage,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  dividerWrap: {
    marginBottom: 12,
  },
  title: {
    ...TYPOGRAPHY.sectionHeading,
    fontSize: 18,
    textAlign: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY.secondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    maxWidth: 280,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 18,
  },
});
