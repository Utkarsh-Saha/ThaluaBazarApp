import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, Navigation } from 'lucide-react-native';
import { COLORS, FONT_FAMILY, RADIUS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { triggerHaptic } from '../lib/haptics';

interface RadiusSliderProps {
  radiusKm: number;
  onRadiusChange: (km: number) => void;
}

const PRESETS = [3, 5, 10, 15, 25];

export const RadiusSlider: React.FC<RadiusSliderProps> = ({ radiusKm, onRadiusChange }) => {
  const { language } = useLanguage();

  const handleSelectPreset = (km: number) => {
    triggerHaptic('light');
    onRadiusChange(km);
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <View style={styles.leftLabel}>
          <View style={styles.iconCircle}>
            <MapPin size={15} color={COLORS.primary} />
          </View>
          <Text style={styles.heading}>
            {language === 'as' ? 'স্থানীয় দূৰত্বৰ সীমা' : 'Hyperlocal Radius'}
          </Text>
        </View>
        <View style={styles.badge}>
          <Navigation size={11} color={COLORS.freshLeaf} />
          <Text style={styles.badgeText}>
            {radiusKm} km {language === 'as' ? 'ভিতৰত' : 'radius'}
          </Text>
        </View>
      </View>

      <View style={styles.presetsRow}>
        {PRESETS.map((preset) => {
          const isSelected = radiusKm === preset;
          return (
            <TouchableOpacity
              key={preset}
              style={[styles.presetChip, isSelected && styles.selectedPresetChip]}
              onPress={() => handleSelectPreset(preset)}
              activeOpacity={0.75}
            >
              <Text style={[styles.presetText, isSelected && styles.selectedPresetText]}>
                {preset} km
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.softSage,
    padding: 14,
    borderRadius: RADIUS.lg,
    marginHorizontal: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  leftLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 7,
  },
  presetChip: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedPresetChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  selectedPresetText: {
    color: COLORS.textInverse,
    fontWeight: '700',
  },
});
