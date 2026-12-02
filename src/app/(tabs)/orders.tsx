import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { ShoppingBag, ChevronRight, PackageCheck, Clock, Star, MessageCircle, Store } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Header } from '../../components/Header';
import { OrderTrackingStepper } from '../../components/OrderTrackingStepper';
import { ReviewModal } from '../../components/ReviewModal';
import { EmptyState } from '../../components/ui';
import { COLORS, SHADOWS } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { useOrders } from '../../context/OrderContext';
import { Order } from '../../types';
import { triggerHaptic } from '../../lib/haptics';
import { supabase } from '../../lib/supabase';

export default function OrdersScreen() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const { buyerOrders } = useOrders();
  const [activeFilter, setActiveFilter] = useState<'all' | 'ongoing' | 'completed'>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(buyerOrders[0]?.id || null);
  const [reviewModalOrder, setReviewModalOrder] = useState<Order | null>(null);
  const [reviewedOrders, setReviewedOrders] = useState<Record<string, { rating: number }>>({});

  useEffect(() => {
    // Load cached reviews
    AsyncStorage.getItem('@thaluwa_reviewed_orders').then((val) => {
      if (val) {
        try {
          setReviewedOrders(JSON.parse(val));
        } catch {
          // Ignore
        }
      }
    });

    // Check remote reviews for completed orders
    const completedIds = buyerOrders.filter((o) => o.status === 'COMPLETED').map((o) => o.id);
    if (completedIds.length > 0) {
      supabase
        .from('reviews')
        .select('order_id, rating')
        .in('order_id', completedIds)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setReviewedOrders((prev) => {
              const updated = { ...prev };
              data.forEach((r: any) => {
                if (r.order_id) updated[r.order_id] = { rating: r.rating || 5 };
              });
              AsyncStorage.setItem('@thaluwa_reviewed_orders', JSON.stringify(updated)).catch(() => {});
              return updated;
            });
          }
        });
    }
  }, [buyerOrders]);

  const filtered = buyerOrders.filter((ord) => {
    if (activeFilter === 'ongoing') return ord.status !== 'COMPLETED' && ord.status !== 'CANCELLED';
    if (activeFilter === 'completed') return ord.status === 'COMPLETED';
    return true;
  });

  const toggleExpand = (id: string) => {
    triggerHaptic('light');
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  return (
    <View style={styles.container}>
      <Header
        subtitle={
          language === 'as' ? 'মোৰ অৰ্ডাৰ আৰু সজীৱ স্থিতি' : 'Live Order Tracking & History'
        }
      />

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, activeFilter === 'all' && styles.activeFilterChip]}
          onPress={() => {
            triggerHaptic('light');
            setActiveFilter('all');
          }}
        >
          <Text
            style={[styles.filterText, activeFilter === 'all' && styles.activeFilterText]}
          >
            {language === 'as' ? 'সকলো' : 'All'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, activeFilter === 'ongoing' && styles.activeFilterChip]}
          onPress={() => {
            triggerHaptic('light');
            setActiveFilter('ongoing');
          }}
        >
          <Text
            style={[styles.filterText, activeFilter === 'ongoing' && styles.activeFilterText]}
          >
            {language === 'as' ? 'চলমান অৰ্ডাৰ' : 'Ongoing'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, activeFilter === 'completed' && styles.activeFilterChip]}
          onPress={() => {
            triggerHaptic('light');
            setActiveFilter('completed');
          }}
        >
          <Text
            style={[styles.filterText, activeFilter === 'completed' && styles.activeFilterText]}
          >
            {language === 'as' ? 'সম্পূৰ্ণ হ’ল' : 'Delivered'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isExpanded = expandedOrderId === item.id;
          return (
            <View style={styles.orderCard}>
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => toggleExpand(item.id)}
                activeOpacity={0.8}
              >
                <View>
                  <View style={styles.orderNumberRow}>
                    <Text style={styles.orderNumber}>{item.order_number}</Text>
                    <View
                      style={[
                        styles.statusTag,
                        item.status === 'COMPLETED'
                          ? styles.statusTagCompleted
                          : styles.statusTagOngoing,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusTagText,
                          item.status === 'COMPLETED'
                            ? styles.statusTextCompleted
                            : styles.statusTextOngoing,
                        ]}
                      >
                        {item.status.replace('_', ' ')}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusTag,
                        {
                          marginLeft: 6,
                          backgroundColor: item.payment_status === 'paid' ? COLORS.successLight : COLORS.goldLight,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: '700',
                          color: item.payment_status === 'paid' ? COLORS.primary : COLORS.goldDark,
                        }}
                      >
                        {item.payment_status === 'paid' ? 'PAID' : 'COD'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.sellerRow}>
                    <Store size={12} color={COLORS.freshLeaf} />
                    <Text style={styles.sellerName}>{item.seller_name}</Text>
                  </View>
                  <Text style={styles.dateText}>
                    {new Date(item.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                </View>

                <View style={styles.headerRight}>
                  <Text style={styles.orderTotal}>₹{item.total}</Text>
                  <Text style={styles.itemCount}>
                    {item.items.length} {language === 'as' ? 'সামগ্ৰী' : 'items'}
                  </Text>
                  <ChevronRight
                    size={18}
                    color={COLORS.textSecondary}
                    style={{ transform: [{ rotate: isExpanded ? '90deg' : '0deg' }] }}
                  />
                </View>
              </TouchableOpacity>

              {/* Items Preview */}
              <View style={styles.itemsPreview}>
                {item.items.map((oi) => (
                  <View key={oi.id} style={styles.itemLine}>
                    <Text style={styles.itemLineTitle} numberOfLines={1}>
                      • {oi.title} ({oi.quantity} {oi.unit})
                    </Text>
                    <Text style={styles.itemLinePrice}>₹{oi.line_total}</Text>
                  </View>
                ))}
              </View>

              {/* Tracking Stepper if expanded */}
              {isExpanded && (
                <View style={styles.expandedSection}>
                  <View style={styles.divider} />
                  <Text style={styles.stepperSectionTitle}>
                    {language === 'as' ? 'অৰ্ডাৰৰ অগ্ৰগতি' : 'Order Tracking Timeline'}
                  </Text>
                  <OrderTrackingStepper currentStatus={item.status} />

                  <View style={styles.deliveryDetailsBox}>
                    <Text style={styles.deliveryDetailsTitle}>
                      {item.pickup_or_delivery === 'delivery'
                        ? language === 'as'
                          ? 'বিতৰণৰ ঠিকনা:'
                          : 'Delivery Address:'
                        : language === 'as'
                        ? 'সংগ্ৰহৰ স্থান:'
                        : 'Self Pickup Location:'}
                    </Text>
                    <Text style={styles.deliveryDetailsAddress}>
                      {item.delivery_address || 'Mangaldai Town Market'}
                    </Text>
                  </View>
                </View>
              )}

              {/* Order Card Action Buttons */}
              <View style={styles.orderCardActionsRow}>
                <TouchableOpacity
                  style={styles.chatProducerBtn}
                  onPress={() => {
                    triggerHaptic('light');
                    router.push({
                      pathname: `/chat/order-${item.id}`,
                      params: {
                        sellerId: item.seller_id,
                        sellerName: item.seller_name,
                        sellerPhone: item.seller_phone,
                        buyerId: item.buyer_id,
                        buyerName: item.buyer_name,
                        listingTitle: item.items[0]?.title || `Order #${item.order_number}`,
                      },
                    });
                  }}
                  activeOpacity={0.8}
                >
                  <MessageCircle size={14} color={COLORS.primary} />
                  <Text style={styles.chatProducerBtnText}>
                    {language === 'as' ? 'উৎপাদকৰ সৈতে চাট' : 'Chat / Voice Note'}
                  </Text>
                </TouchableOpacity>

                {/* Review & Feedback Section for Completed Orders */}
                {item.status === 'COMPLETED' && (
                  <View style={styles.reviewActionContainer}>
                    {reviewedOrders[item.id] ? (
                      <View style={styles.reviewedBadge}>
                        <Star size={13} color={COLORS.gold} fill={COLORS.gold} />
                        <Text style={styles.reviewedText}>
                          {language === 'as' ? 'ৰেটিং দিয়া হ’ল' : 'Reviewed'} ({reviewedOrders[item.id].rating}★)
                        </Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.rateBtn}
                        onPress={() => {
                          triggerHaptic('light');
                          setReviewModalOrder(item);
                        }}
                        activeOpacity={0.8}
                      >
                        <Star size={14} color={COLORS.gold} fill={COLORS.gold} />
                        <Text style={styles.rateBtnText}>
                          {language === 'as' ? 'ৰেটিং দিয়ক' : 'Rate Order'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<ShoppingBag size={32} color={COLORS.primary} />}
            title={language === 'as' ? 'কোনো অৰ্ডাৰ পোৱা নগ’ল' : 'No orders found'}
            subtitle={
              language === 'as'
                ? 'ওচৰৰ উৎপাদক আৰু আত্মসহায়ক গোটৰ পৰা সতেজ সামগ্ৰী অৰ্ডাৰ কৰক।'
                : 'Explore fresh local produce from nearby farms and village SHGs to place your first order.'
            }
            ctaLabel={language === 'as' ? 'সামগ্ৰী চাওক' : 'Explore Products'}
            onCtaPress={() => router.push('/(tabs)/explore')}
          />
        }
      />

      {/* Review Modal */}
      <ReviewModal
        visible={!!reviewModalOrder}
        order={reviewModalOrder}
        onClose={() => setReviewModalOrder(null)}
        onSuccess={(orderId, rating) => {
          setReviewedOrders((prev) => ({
            ...prev,
            [orderId]: { rating },
          }));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeFilterChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeFilterText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusTagOngoing: {
    backgroundColor: COLORS.secondaryLight,
  },
  statusTagCompleted: {
    backgroundColor: COLORS.successLight,
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  statusTextOngoing: {
    color: COLORS.secondary,
  },
  statusTextCompleted: {
    color: COLORS.success,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  sellerName: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  itemCount: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  itemsPreview: {
    backgroundColor: COLORS.background,
    padding: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 4,
  },
  itemLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemLineTitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
    marginRight: 8,
  },
  itemLinePrice: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  expandedSection: {
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginBottom: 12,
  },
  stepperSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  deliveryDetailsBox: {
    backgroundColor: COLORS.primaryLight,
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  deliveryDetailsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  deliveryDetailsAddress: {
    fontSize: 12,
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 10,
  },
  orderCardActionsRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  chatProducerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.softSage,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  chatProducerBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  reviewActionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.goldLight,
    borderWidth: 1,
    borderColor: COLORS.warningBorder,
  },
  rateBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.goldDark,
  },
  reviewedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: COLORS.successLight,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  reviewedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
