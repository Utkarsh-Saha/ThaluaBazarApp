import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import { COLORS } from '../../constants/theme';

/**
 * Minimal geometric Assamese Jaapi & fresh leaf emblem for brand headers and About cards.
 */
export const JaapiLogoMark: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    {/* Outer Jaapi woven brim */}
    <Path
      d="M3 20.5C3 19.2 8.8 14 16 14C23.2 14 29 19.2 29 20.5C29 21.8 23.2 23 16 23C8.8 23 3 21.8 3 20.5Z"
      fill={COLORS.softSage}
      stroke={COLORS.primary}
      strokeWidth={1.6}
    />
    {/* Conical Jaapi crown */}
    <Path
      d="M9.5 16.8L16 7.5L22.5 16.8"
      fill={COLORS.primary}
    />
    {/* Turmeric gold crown band & finial */}
    <Path
      d="M12.2 13.8H19.8"
      stroke={COLORS.gold}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Circle cx={16} cy={6.5} r={1.8} fill={COLORS.gold} />
    {/* Fresh leaf accent */}
    <Path
      d="M16 26.5C19.5 26.5 22.5 24.5 24 22.5C20.5 22.2 17.8 23.8 16 26.5Z"
      fill={COLORS.freshLeaf}
    />
  </Svg>
);

/**
 * Subtle horizontal Gamusa-inspired phool divider for onboarding, banners, and empty states.
 */
export const GamusaDivider: React.FC<{ width?: number }> = ({ width = 120 }) => (
  <View style={{ alignItems: 'center' }}>
    <Svg width={width} height={10} viewBox="0 0 120 10" fill="none">
      <Rect x={0} y={4.5} width={40} height={1} rx={0.5} fill={COLORS.borderStrong} />
      <Path d="M50 5L54 1.5L58 5L54 8.5L50 5Z" fill={COLORS.gamusaRed} opacity={0.85} />
      <Path d="M60 5L64 1.5L68 5L64 8.5L60 5Z" fill={COLORS.primary} />
      <Path d="M70 5L74 1.5L78 5L74 8.5L70 5Z" fill={COLORS.gold} />
      <Rect x={82} y={4.5} width={38} height={1} rx={0.5} fill={COLORS.borderStrong} />
    </Svg>
  </View>
);

/**
 * Minimalist Assam village marketplace & rolling green hills illustration for empty states.
 */
export const VillageMarketIllustration: React.FC<{ width?: number; height?: number }> = ({
  width = 160,
  height = 112,
}) => (
  <Svg width={width} height={height} viewBox="0 0 160 112" fill="none">
    {/* Warm sky halo */}
    <Circle cx={80} cy={54} r={46} fill={COLORS.softSage} />
    {/* Turmeric sun */}
    <Circle cx={114} cy={30} r={9} fill={COLORS.gold} opacity={0.85} />

    {/* Rolling Assam hills */}
    <Path
      d="M18 82C36 62 58 60 80 74C102 60 124 62 142 82V94H18V82Z"
      fill={COLORS.freshLeaf}
      opacity={0.28}
    />
    <Path
      d="M24 88C46 72 68 74 86 84C104 75 122 76 136 88V96H24V88Z"
      fill={COLORS.primary}
      opacity={0.22}
    />

    {/* Minimal bamboo stall canopy */}
    <G>
      <Path
        d="M48 56L80 38L112 56H48Z"
        fill={COLORS.primary}
      />
      <Path
        d="M54 56H106"
        stroke={COLORS.gold}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {/* Support poles */}
      <Rect x={56} y={56} width={3} height={28} rx={1.5} fill={COLORS.text} opacity={0.75} />
      <Rect x={101} y={56} width={3} height={28} rx={1.5} fill={COLORS.text} opacity={0.75} />
      {/* Woven basket on counter */}
      <Rect x={52} y={76} width={56} height={8} rx={4} fill={COLORS.surface} stroke={COLORS.primary} strokeWidth={1.6} />
      <Path
        d="M68 76C68 69 73 65 80 65C87 65 92 69 92 76H68Z"
        fill={COLORS.gold}
        opacity={0.9}
      />
      {/* Rice grain / leaf sprig */}
      <Path
        d="M77 65C77 60 80 57 83 55C83 59 81 63 77 65Z"
        fill={COLORS.freshLeaf}
      />
    </G>
  </Svg>
);
