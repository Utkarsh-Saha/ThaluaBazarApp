import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Crown,
  CheckCircle,
  Sparkles,
  Calendar,
  CreditCard,
  Zap,
  X,
  QrCode,
} from 'lucide-react-native';
import { COLORS, SHADOWS } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { triggerHaptic } from '../../lib/haptics';

export default function SellerSubscriptionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language } = useLanguage();
  const { sellerProfile } = useAuth();

  const [selectedPlan, setSelectedPlan] = useState<'quarterly' | 'yearly'>('quarterly');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [renewing, setRenewing] = useState(false);

  const selectedAmount = selectedPlan === 'quarterly' ? '99' : '499';

  const handleRenew = () => {
    triggerHaptic('medium');
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = () => {
    triggerHaptic('success');
    setRenewing(true);
    setTimeout(() => {
      setRenewing(false);
      setShowPaymentModal(false);
      Alert.alert(
        language === 'as' ? 'পেকেজ নবীকৰণ সফল!' : 'Subscription Renewed!',
        selectedPlan === 'quarterly'
          ? language === 'as'
            ? 'আপোনাৰ বিক্ৰেতা পৰিকল্পনা অহা ৯০ দিন (৩ মাহ) ৰ বাবে বৃদ্ধি কৰা হ’ল।'
            : 'Your producer membership has been extended for 90 days (3 months).'
          : language === 'as'
          ? 'আপোনাৰ বাৰ্ষিক সদস্যপদ অহা ১ বছৰ (৩৬৫ দিন) ৰ বাবে সক্ৰিয় কৰা হ’ল।'
          : 'Your yearly membership has been activated for 1 year (365 days).'
      );
    }, 1000);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            triggerHaptic('light');
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/seller/dashboard');
            }
          }}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {language === 'as' ? 'বিক্ৰেতা চাবস্ক্ৰিপশ্বন' : 'Seller Subscription'}
        </Text>

        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Active Plan Card (from Blueprint) */}
        <View style={styles.activePlanCard}>
          <View style={styles.planHeader}>
            <View>
              <Text style={styles.planLabel}>
                {sellerProfile?.business_name
                  ? `${sellerProfile.business_name} • ${language === 'as' ? 'বৰ্তমানৰ পৰিকল্পনা' : 'Current Plan'}`
                  : (language === 'as' ? 'বৰ্তমানৰ পৰিকল্পনা' : 'Current Plan')}
              </Text>
              <Text style={styles.activePlanName}>
                {language === 'as' ? '৩ মহীয়া উৎপাদক সদস্যপদ' : '3-Month Producer Membership'}
              </Text>
            </View>
            <View style={styles.crownCircle}>
              <Crown size={22} color={COLORS.secondary} />
            </View>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceAmount}>₹99</Text>
            <Text style={styles.pricePeriod}>
              / {language === 'as' ? '৩ মাহ (৯০ দিন)' : '3 months (90 days)'}
            </Text>
          </View>

          <View style={styles.validityRow}>
            <Calendar size={14} color={COLORS.textSecondary} />
            <Text style={styles.validityText}>
              {language === 'as' ? 'বৈধতা: ১০ নৱেম্বৰ ২০২৬ লৈ' : 'Valid till: 10 Nov 2026'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.renewBtn}
            onPress={handleRenew}
            activeOpacity={0.85}
          >
            <Zap size={16} color="#FFFFFF" />
            <Text style={styles.renewBtnText}>
              {language === 'as' ? 'এতিয়াই নবীকৰণ কৰক' : 'Renew Plan Now'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Upgrade Plan Options */}
        <Text style={styles.sectionHeading}>
          {language === 'as' ? 'সদস্যপদ পেকেজসমূহ বাছক' : 'Available Producer Membership Plans'}
        </Text>

        {/* Plan 1: 3-Month / 90 Days Membership */}
        <TouchableOpacity
          style={[styles.planCard, selectedPlan === 'quarterly' && styles.selectedPlanCard]}
          onPress={() => {
            triggerHaptic('light');
            setSelectedPlan('quarterly');
          }}
          activeOpacity={0.88}
        >
          <View style={styles.planCardTop}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.planTitle}>
                {language === 'as' ? '৩ মহীয়া সদস্যপদ' : '3-Month Membership'}
              </Text>
              <Text style={styles.planSub}>
                {language === 'as'
                  ? '৯০ দিনৰ বৈধতা • ব্যক্তিগত উৎপাদক আৰু স্থানীয় বিক্ৰেতাৰ বাবে'
                  : '90 days validity • For individual producers & local sellers'}
              </Text>
            </View>
            <Text style={styles.cardPrice}>
              ₹99
              <Text style={styles.cardPricePeriod}>
                /{language === 'as' ? '৯০ দিন' : '90 days'}
              </Text>
            </Text>
          </View>

          <View style={styles.featureList}>
            <View style={styles.featureRow}>
              <CheckCircle size={14} color={COLORS.primary} />
              <Text style={styles.featureText}>Up to 15 active product listings</Text>
            </View>
            <View style={styles.featureRow}>
              <CheckCircle size={14} color={COLORS.primary} />
              <Text style={styles.featureText}>15 km hyperlocal buyer discovery radius</Text>
            </View>
            <View style={styles.featureRow}>
              <CheckCircle size={14} color={COLORS.primary} />
              <Text style={styles.featureText}>Direct UPI settlements with 0% gateway cuts</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Plan 2: Yearly Membership */}
        <TouchableOpacity
          style={[styles.planCard, selectedPlan === 'yearly' && styles.selectedPlanCard]}
          onPress={() => {
            triggerHaptic('light');
            setSelectedPlan('yearly');
          }}
          activeOpacity={0.88}
        >
          <View style={styles.proBadge}>
            <Sparkles size={12} color="#FFFFFF" />
            <Text style={styles.proBadgeText}>
              {language === 'as' ? 'শ্ৰেষ্ঠ পেকেজ • ১ বছৰ' : 'BEST VALUE • 1 YEAR'}
            </Text>
          </View>

          <View style={styles.planCardTop}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.planTitle}>
                {language === 'as' ? 'বাৰ্ষিক সদস্যপদ' : 'Yearly Membership'}
              </Text>
              <Text style={styles.planSub}>
                {language === 'as'
                  ? '১ বছৰৰ বৈধতা • নিৰৱচ্ছিন্ন বিক্ৰী আৰু বিশেষ সুবিধা'
                  : '1 year validity • Best value for growing local producers'}
              </Text>
            </View>
            <Text style={[styles.cardPrice, { color: COLORS.secondary }]}>
              ₹499
              <Text style={styles.cardPricePeriod}>
                /{language === 'as' ? 'বছৰ' : 'year'}
              </Text>
            </Text>
          </View>

          <View style={styles.featureList}>
            <View style={styles.featureRow}>
              <CheckCircle size={14} color={COLORS.secondary} />
              <Text style={styles.featureText}>Unlimited product listings & bulk stock</Text>
            </View>
            <View style={styles.featureRow}>
              <CheckCircle size={14} color={COLORS.secondary} />
              <Text style={styles.featureText}>25 km wide-radius district visibility</Text>
            </View>
            <View style={styles.featureRow}>
              <CheckCircle size={14} color={COLORS.secondary} />
              <Text style={styles.featureText}>Featured banner spotlight in Explore Feed</Text>
            </View>
            <View style={styles.featureRow}>
              <CheckCircle size={14} color={COLORS.secondary} />
              <Text style={styles.featureText}>Priority WhatsApp & phone support for 365 days</Text>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Payment Modal */}
      <Modal visible={showPaymentModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {language === 'as' ? 'UPI দ্বাৰা পৰিশোধ' : 'UPI Instant Renewal'}
              </Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <X size={20} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.qrBox}>
              <QrCode size={100} color={COLORS.primary} />
              <Text style={styles.qrText}>Scan via Google Pay / PhonePe / BHIM</Text>
              <Text style={styles.qrAmount}>
                ₹{selectedAmount}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.confirmPayBtn}
              onPress={handleConfirmPayment}
              disabled={renewing}
              activeOpacity={0.85}
            >
              <CreditCard size={16} color="#FFFFFF" />
              <Text style={styles.confirmPayText}>
                {renewing
                  ? language === 'as'
                    ? 'যাচাই কৰি থকা হৈছে...'
                    : 'Verifying UPI Payment...'
                  : language === 'as'
                  ? 'পৰিশোধ সম্পূৰ্ণ কৰক'
                  : 'Confirm ₹' + selectedAmount + ' Payment'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  activePlanCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    ...SHADOWS.md,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  activePlanName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  crownCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 12,
  },
  priceAmount: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.primary,
  },
  pricePeriod: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  validityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  validityText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  renewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.secondary,
    paddingVertical: 12,
    borderRadius: 12,
    ...SHADOWS.sm,
  },
  renewBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 6,
  },
  planCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
  selectedPlanCard: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.softSage,
  },
  proBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  proBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  planCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  planTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  planSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    maxWidth: 200,
  },
  cardPrice: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
  },
  cardPricePeriod: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  featureList: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 12,
    color: COLORS.text,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  qrBox: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: COLORS.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '100%',
    gap: 8,
  },
  qrText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  qrAmount: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.primary,
  },
  confirmPayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 20,
    ...SHADOWS.md,
  },
  confirmPayText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
