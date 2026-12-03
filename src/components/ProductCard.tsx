import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Check, MapPin, Leaf, Store } from 'lucide-react-native';
import { Listing } from '../types';
import { COLORS, FONT_FAMILY, RADIUS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { triggerHaptic } from '../lib/haptics';

interface ProductCardProps {
  listing: Listing;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({ listing, layout = 'grid' }) => {
  const router = useRouter();
  const { language } = useLanguage();
  const { cart, addToCart } = useCart();
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const fallbackImage =
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400';
  const rawUri = listing.image_url?.trim() || '';
  const resolvedImageUri = rawUri.length > 0 && failedUri !== rawUri ? rawUri : fallbackImage;

  const cartItem = cart.find((item) => item.listing.id === listing.id);
  const isInCart = !!cartItem;
  const isOutOfStock = listing.stock <= 0 || listing.status === 'sold_out';
  const isLowStock = !isOutOfStock && listing.stock <= 5;

  const title = language === 'as' ? listing.title_as : listing.title_en;

  const handlePress = () => {
    triggerHaptic('light');
    router.push(`/product/${listing.id}`);
  };

  const handleAdd = (e: any) => {
    e.stopPropagation?.();
    if (isOutOfStock) return;
    addToCart(listing, 1);
  };

  return (
    <TouchableOpacity
      style={[styles.card, layout === 'list' && styles.listCard]}
      onPress={handlePress}
      activeOpacity={0.88}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: resolvedImageUri }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setFailedUri(rawUri)}
        />

        {listing.is_organic && (
          <View style={styles.badgeOrganic}>
            <Leaf size={10} color={COLORS.textInverse} />
            <Text style={styles.badgeText}>
              {language === 'as' ? 'জৈৱিক' : 'Organic'}
            </Text>
          </View>
        )}

        {isOutOfStock ? (
          <View style={[styles.topRightBadge, styles.soldOutBadge]}>
            <Text style={styles.soldOutText}>
              {language === 'as' ? 'শেষ হৈছে' : 'Sold out'}
            </Text>
          </View>
        ) : isLowStock ? (
          <View style={[styles.topRightBadge, styles.lowStockBadge]}>
            <Text style={styles.badgeText}>
              {language === 'as' ? 'সীমিত' : 'Few left'}
            </Text>
          </View>
        ) : null}

        <View style={styles.distanceBadge}>
          <MapPin size={10} color={COLORS.primary} />
          <Text style={styles.distanceText}>{listing.distance_km || 3.2} km</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        <View style={styles.sellerRow}>
          <Store size={11} color={COLORS.freshLeaf} />
          <Text style={styles.sellerName} numberOfLines={1}>
            {listing.seller_name}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.locationRow}>
            <MapPin size={10} color={COLORS.textSecondary} />
            <Text style={styles.villageText} numberOfLines={1}>
              {listing.village}
            </Text>
          </View>

          <View style={styles.availabilityRow}>
            <View
              style={[
                styles.stockDot,
                { backgroundColor: isOutOfStock ? COLORS.textSecondary : COLORS.freshLeaf },
              ]}
            />
            <Text
              style={[
                styles.stockLabel,
                { color: isOutOfStock ? COLORS.textSecondary : COLORS.freshLeaf },
              ]}
              numberOfLines={1}
            >
              {isOutOfStock
                ? language === 'as'
                  ? 'শেষ'
                  : 'Out'
                : language === 'as'
                ? 'মজুত'
                : 'In stock'}
            </Text>
          </View>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{listing.price}</Text>
            <Text style={styles.unit}>/{listing.unit}</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.addButton,
              isInCart && styles.addedButton,
              isOutOfStock && styles.disabledButton,
            ]}
            onPress={handleAdd}
            disabled={isOutOfStock}
            activeOpacity={0.75}
            accessibilityLabel={isInCart ? 'Added to cart' : 'Add to cart'}
          >
            {isInCart ? (
              <View style={styles.addedBadge}>
                <Check size={13} color={COLORS.textInverse} />
                <Text style={styles.addedText}>{cartItem.quantity}</Text>
              </View>
            ) : (
              <Plus size={16} color={isOutOfStock ? COLORS.textSecondary : COLORS.textInverse} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
    marginBottom: 12,
  },
  listCard: {
    flexDirection: 'row',
    height: 124,
  },
  imageContainer: {
    height: 140,
    width: '100%',
    backgroundColor: COLORS.softSage,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badgeOrganic: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  topRightBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  lowStockBadge: {
    backgroundColor: COLORS.gold,
  },
  soldOutBadge: {
    backgroundColor: 'rgba(36, 49, 43, 0.78)',
  },
  badgeText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '700',
  },
  soldOutText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '700',
  },
  distanceBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  distanceText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 20,
    minHeight: 40,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  sellerName: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    flex: 1,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
  },
  villageText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    flex: 1,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  stockLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flex: 1,
  },
  price: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  unit: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginLeft: 2,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    minWidth: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedButton: {
    backgroundColor: COLORS.freshLeaf,
    paddingHorizontal: 9,
  },
  disabledButton: {
    backgroundColor: COLORS.surfaceTint,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  addedText: {
    color: COLORS.textInverse,
    fontSize: 12,
    fontWeight: '700',
  },
});
