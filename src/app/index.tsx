import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShoppingBag, Store, Globe, ArrowRight, Sparkles } from 'lucide-react-native';
import { COLORS, FONT_FAMILY, RADIUS, SHADOWS } from '../constants/theme';
import { JaapiLogoMark, GamusaDivider, AssamMapLogo } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { triggerHaptic } from '../lib/haptics';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, toggleLanguage, t } = useLanguage();
  const { setSelectedEntryRole, switchRole, user, isAuthenticated, isLoading, role, sellerProfile } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      const target = role === 'seller'
        ? (sellerProfile ? '/seller/dashboard' : '/seller/register')
        : '/(tabs)/explore';
      router.replace(target as any);
    }
  }, [isLoading, isAuthenticated, user, role, sellerProfile, router]);

  const handleSelectRole = (selectedRole: 'buyer' | 'seller') => {
    triggerHaptic('medium');
    setSelectedEntryRole(selectedRole);
    switchRole(selectedRole);
    router.push('/(auth)/login');
  };

  if (isLoading || (isAuthenticated && user)) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
      {/* Top Header with Language Switch */}
      <View style={styles.topBar}>
        <View>
          <View style={styles.brandRow}>
            <JaapiLogoMark size={26} />
            <Text style={styles.brandName}>
              {language === 'as' ? 'থলুৱা বজাৰ' : 'Thaluwa Bazar'}
            </Text>
          </View>
          <View style={styles.assamMottoRow}>
            <AssamMapLogo width={18} height={13} />
            <Text style={styles.assamMottoText}>জয় আই অসম</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.langBtn}
          onPress={() => {
            triggerHaptic('light');
            toggleLanguage();
          }}
          activeOpacity={0.8}
        >
          <Globe size={14} color={COLORS.primary} />
          <Text style={styles.langText}>
            {language === 'en' ? 'অসমীয়া' : 'English'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Hero Content */}
      <View style={styles.heroSection}>
        <View style={styles.heroBadge}>
          <Sparkles size={14} color={COLORS.goldDark} />
          <Text style={styles.heroBadgeText}>
            {language === 'as' ? 'অসমৰ প্ৰথম স্থানীয় বজাৰ' : "Assam's Hyperlocal Market"}
          </Text>
        </View>

        <Text style={styles.welcomeTitle}>{t('welcomeTitle')}</Text>
        <Text style={styles.brandPromise}>
          {language === 'as'
            ? 'আপোনাৰ স্থানীয় বজাৰ। আপোনাৰ স্থানীয় মানুহ। আপোনাৰ স্থানীয় অৰ্থনীতি।'
            : 'Your local market. Your local people. Your local economy.'}
        </Text>
        <Text style={styles.welcomeSubtitle}>{t('welcomeSubtitle')}</Text>
        <View style={styles.gamusaWrap}>
          <GamusaDivider width={120} />
        </View>
      </View>

      {/* Two Choice Cards (BUY vs SELL) */}
      <View style={styles.cardsContainer}>
        {/* BUY CARD */}
        <TouchableOpacity
          style={[styles.roleCard, styles.buyCard]}
          onPress={() => handleSelectRole('buyer')}
          activeOpacity={0.88}
        >
          <View style={[styles.iconCircle, { backgroundColor: COLORS.primaryLight }]}>
            <ShoppingBag size={32} color={COLORS.primary} />
          </View>

          <View style={styles.roleCardContent}>
            <Text style={[styles.roleTitle, { color: COLORS.primary }]}>
              {t('buyRoleTitle')}
            </Text>
            <Text style={styles.roleSubtitle}>{t('buyRoleSubtitle')}</Text>
          </View>

          <View style={[styles.arrowButton, { backgroundColor: COLORS.primary }]}>
            <ArrowRight size={18} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* SELL CARD */}
        <TouchableOpacity
          style={[styles.roleCard, styles.sellCard]}
          onPress={() => handleSelectRole('seller')}
          activeOpacity={0.88}
        >
          <View style={[styles.iconCircle, { backgroundColor: COLORS.secondaryLight }]}>
            <Store size={32} color={COLORS.secondary} />
          </View>

          <View style={styles.roleCardContent}>
            <Text style={[styles.roleTitle, { color: COLORS.secondary }]}>
              {t('sellRoleTitle')}
            </Text>
            <Text style={styles.roleSubtitle}>{t('sellRoleSubtitle')}</Text>
          </View>

          <View style={[styles.arrowButton, { backgroundColor: COLORS.secondary }]}>
            <ArrowRight size={18} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandName: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: -0.5,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  assamMottoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  assamMottoText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.freshLeaf,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.softSage,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  heroSection: {
    marginTop: 20,
    marginBottom: 16,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.goldLight,
    borderWidth: 1,
    borderColor: COLORS.warningBorder,
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    marginBottom: 14,
  },
  heroBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.goldDark,
  },
  welcomeTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  brandPromise: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 8,
    lineHeight: 20,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
    lineHeight: 21,
  },
  gamusaWrap: {
    marginTop: 16,
    alignItems: 'flex-start',
  },
  cardsContainer: {
    gap: 16,
    marginVertical: 20,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    ...SHADOWS.md,
  },
  buyCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.primaryBorder,
  },
  sellCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.goldBorder,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleCardContent: {
    flex: 1,
    marginLeft: 16,
    marginRight: 8,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  roleSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 16,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerSection: {
    alignItems: 'center',
    paddingTop: 10,
  },
  directLoginButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  directLoginText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
});
