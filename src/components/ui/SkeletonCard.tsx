import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../../constants/theme';

/**
 * Subtle warm placeholder grid shown while products are loading.
 */
export const ProductSkeletonGrid: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={styles.card}>
          <View style={styles.imageBox} />
          <View style={styles.body}>
            <View style={[styles.line, { width: '82%', height: 14 }]} />
            <View style={[styles.line, { width: '58%', height: 11, marginTop: 8 }]} />
            <View style={styles.footer}>
              <View style={[styles.line, { width: '42%', height: 16 }]} />
              <View style={styles.btnPlaceholder} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  card: {
    width: '48.5%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 12,
  },
  imageBox: {
    height: 138,
    backgroundColor: COLORS.softSage,
  },
  body: {
    padding: 12,
  },
  line: {
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.surfaceTint,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  btnPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.softSage,
  },
});
