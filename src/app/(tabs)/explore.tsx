import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Search, Sprout, SlidersHorizontal, X, Mic } from 'lucide-react-native';
import { Header } from '../../components/Header';
import { RadiusSlider } from '../../components/RadiusSlider';
import { CategoryPills } from '../../components/CategoryPills';
import { ProductCard } from '../../components/ProductCard';
import { FilterModal } from '../../components/FilterModal';
import { OfflineBanner } from '../../components/OfflineBanner';
import { EmptyState, ProductSkeletonGrid } from '../../components/ui';
import * as IntentLauncher from 'expo-intent-launcher';
import { COLORS, FONT_FAMILY, RADIUS, SHADOWS, TYPOGRAPHY } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { useListings } from '../../context/ListingsContext';
import { useAuth } from '../../context/AuthContext';
import { triggerHaptic } from '../../lib/haptics';

export default function ExploreScreen() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const {
    categories,
    radiusKm,
    setRadiusKm,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    resetFilters,
    hasActiveFilters,
    filteredListings,
    isLoading,
  } = useListings();

  const [showFilterModal, setShowFilterModal] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<any>(null);

  const handleLaunchGoogleVoice = async () => {
    triggerHaptic('medium');

    if (Platform.OS === 'android') {
      try {
        const result = await IntentLauncher.startActivityAsync(
          'android.speech.action.RECOGNIZE_SPEECH',
          {
            extra: {
              'android.speech.extra.LANGUAGE_MODEL': 'free_form',
              'android.speech.extra.PROMPT':
                language === 'as'
                  ? 'থলুৱা সামগ্ৰী কওক (যেনে: জহা চাউল, কাজি নেমু)...'
                  : 'Speak produce name (e.g. Joha Rice, Kaji Nemu)...',
              'android.speech.extra.MAX_RESULTS': 1,
            },
          }
        );

        if (result && (result.resultCode === -1 || result.resultCode === 1)) {
          const extras = ((result as any).extra || (result as any).extras) as any;
          if (extras) {
            const list = extras['android.speech.extra.RESULTS'] || extras['results'];
            const text = Array.isArray(list) ? list[0] : list;
            if (text && typeof text === 'string') {
              setSearchQuery(text.trim());
              return;
            }
          }
        }
      } catch (err) {
        console.warn('[Explore] Google voice intent error:', err);
      }
    } else if (Platform.OS === 'web') {
      if (
        typeof window !== 'undefined' &&
        (('SpeechRecognition' in window) || ('webkitSpeechRecognition' in window))
      ) {
        try {
          const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          const rec = new SpeechRec();
          rec.lang = 'bn-IN';
          rec.onresult = (e: any) => {
            const text = e.results[0][0].transcript;
            if (text) setSearchQuery(text);
          };
          rec.start();
          return;
        } catch {}
      }
    }

    // Fallback: focus input
    searchInputRef.current?.focus();
  };

  const handleResetAll = () => {
    triggerHaptic('medium');
    setSearchQuery('');
    setSelectedCategory(null);
    resetFilters();
  };

  const hasAnyRefinement =
    hasActiveFilters || searchQuery.trim().length > 0 || selectedCategory !== null;

  return (
    <View style={styles.container}>
      <Header />
      <OfflineBanner />

      <FlatList
        data={isLoading && filteredListings.length === 0 ? [] : filteredListings}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* Welcome Greeting Section */}
            <View style={styles.greetingBanner}>
              <Text style={styles.greetingTitle}>
                {user?.name
                  ? `${t('helloUser')} ${user.name} 👋`
                  : language === 'as'
                  ? 'থলুৱা বজাৰলৈ স্বাগতম 👋'
                  : 'Welcome to Thaluwa Bazar 👋'}
              </Text>
              <Text style={styles.greetingSubtitle}>
                {language === 'as'
                  ? 'ওচৰৰ গাঁৱৰ আত্মসহায়ক গোট আৰু উৎপাদকৰ পৰা পোনপটীয়া সতেজ সামগ্ৰী।'
                  : 'Fresh local produce directly from nearby village SHGs & farms.'}
              </Text>
            </View>

            {/* Search Input Bar with Voice Search & Filter Button */}
            <View style={styles.searchRow}>
              <View
                style={[
                  styles.searchContainer,
                  isSearchFocused && styles.searchContainerFocused,
                ]}
              >
                <Search size={19} color={COLORS.primary} />
                <TextInput
                  ref={searchInputRef}
                  style={styles.searchInput}
                  placeholder={
                    language === 'as'
                      ? 'থলুৱা সামগ্ৰী বিচাৰক...'
                      : 'Search fresh local produce...'
                  }
                  placeholderTextColor={COLORS.textMuted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity
                    style={styles.clearSearchBtn}
                    onPress={() => {
                      triggerHaptic('light');
                      setSearchQuery('');
                    }}
                    accessibilityLabel="Clear search"
                  >
                    <X size={16} color={COLORS.textMuted} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.voiceMicBtn}
                  onPress={handleLaunchGoogleVoice}
                  activeOpacity={0.8}
                  accessibilityLabel="Voice search"
                >
                  <Mic size={17} color={COLORS.primary} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.filterBtn, hasActiveFilters && styles.filterBtnActive]}
                onPress={() => {
                  triggerHaptic('light');
                  setShowFilterModal(true);
                }}
                activeOpacity={0.8}
                accessibilityLabel="Filter and sort products"
              >
                <SlidersHorizontal
                  size={19}
                  color={hasActiveFilters ? COLORS.textInverse : COLORS.text}
                />
                {hasActiveFilters && <View style={styles.filterActiveDot} />}
              </TouchableOpacity>
            </View>

            {/* Active Filters Strip */}
            {hasActiveFilters && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.activeFiltersStrip}
              >
                {filters.sortBy !== 'distance' && (
                  <View style={styles.activeFilterChip}>
                    <Text style={styles.activeFilterChipText}>
                      {filters.sortBy === 'price_asc'
                        ? language === 'as'
                          ? 'কম মূল্য'
                          : 'Price: Low to High'
                        : filters.sortBy === 'price_desc'
                        ? language === 'as'
                          ? 'বেছি মূল্য'
                          : 'Price: High to Low'
                        : filters.sortBy === 'rating'
                        ? language === 'as'
                          ? 'শীৰ্ষ ৰেটিং'
                          : 'Top Rated'
                        : language === 'as'
                        ? 'সতেজ চপোৱা'
                        : 'Fresh Harvest'}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic('light');
                        setFilters((prev) => ({ ...prev, sortBy: 'distance' }));
                      }}
                    >
                      <X size={13} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                )}

                {filters.organicOnly && (
                  <View style={styles.activeFilterChip}>
                    <Text style={styles.activeFilterChipText}>
                      {language === 'as' ? 'কেৱল জৈৱিক' : 'Organic Only'}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic('light');
                        setFilters((prev) => ({ ...prev, organicOnly: false }));
                      }}
                    >
                      <X size={13} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                )}

                {filters.inStockOnly && (
                  <View style={styles.activeFilterChip}>
                    <Text style={styles.activeFilterChipText}>
                      {language === 'as' ? 'মজুত থকা' : 'In Stock'}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic('light');
                        setFilters((prev) => ({ ...prev, inStockOnly: false }));
                      }}
                    >
                      <X size={13} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                )}

                {filters.maxPrice !== null && (
                  <View style={styles.activeFilterChip}>
                    <Text style={styles.activeFilterChipText}>≤ ₹{filters.maxPrice}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic('light');
                        setFilters((prev) => ({ ...prev, maxPrice: null }));
                      }}
                    >
                      <X size={13} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.clearAllFiltersBtn}
                  onPress={() => {
                    triggerHaptic('medium');
                    resetFilters();
                  }}
                >
                  <Text style={styles.clearAllFiltersText}>
                    {language === 'as' ? 'সকলো মচক' : 'Clear All'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            )}

            {/* Hyperlocal Radius Slider Filter */}
            <RadiusSlider radiusKm={radiusKm} onRadiusChange={setRadiusKm} />

            {/* Category Pills */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('categories')}</Text>
            </View>
            <CategoryPills
              categories={categories}
              selectedCategoryId={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />

            {/* Listings Section Header */}
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithIcon}>
                <Sprout size={18} color={COLORS.freshLeaf} />
                <Text style={styles.sectionTitle}>{t('popularProducts')}</Text>
              </View>
              <View style={styles.itemsCountBadge}>
                <Text style={styles.itemsCountText}>
                  {filteredListings.length} {language === 'as' ? 'সামগ্ৰী' : 'items'}
                </Text>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ProductCard listing={item} />
          </View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ProductSkeletonGrid count={4} />
          ) : (
            <EmptyState
              illustration="market"
              showGamusaAccent
              title={
                language === 'as'
                  ? 'ওচৰত কোনো সামগ্ৰী পোৱা নগ’ল'
                  : 'No products found nearby'
              }
              subtitle={
                language === 'as'
                  ? 'আপোনাৰ দূৰত্বৰ সীমা বৃদ্ধি কৰি ওচৰৰ কৃষক আৰু উৎপাদকৰ সতেজ সামগ্ৰী বিচাৰক।'
                  : 'Discover fresh products from local farmers and producers by expanding your search radius.'
              }
              ctaLabel={
                language === 'as' ? '২৫ কিলোমিটাৰলৈ বৃদ্ধি কৰক' : 'Expand to 25 km'
              }
              onCtaPress={() => {
                triggerHaptic('medium');
                setRadiusKm(25);
              }}
              secondaryCtaLabel={
                hasAnyRefinement
                  ? language === 'as'
                    ? 'ফিল্টাৰ মচক'
                    : 'Reset Filters'
                  : undefined
              }
              onSecondaryCtaPress={hasAnyRefinement ? handleResetAll : undefined}
            />
          )
        }
      />

      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: 28,
  },
  greetingBanner: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 4,
  },
  greetingTitle: {
    ...TYPOGRAPHY.pageHeading,
    fontSize: 24,
    lineHeight: 30,
  },
  greetingSubtitle: {
    ...TYPOGRAPHY.secondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 14,
    gap: 10,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.sm,
  },
  searchContainerFocused: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 0,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  clearSearchBtn: {
    padding: 6,
  },
  voiceMicBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.softSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterActiveDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.gold,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  activeFiltersStrip: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 8,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.softSage,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  activeFilterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  clearAllFiltersBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  clearAllFiltersText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 4,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    ...TYPOGRAPHY.sectionHeading,
    fontSize: 18,
    lineHeight: 24,
  },
  itemsCountBadge: {
    backgroundColor: COLORS.softSage,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
  },
  itemsCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  columnWrapper: {
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48.5%',
  },
});
