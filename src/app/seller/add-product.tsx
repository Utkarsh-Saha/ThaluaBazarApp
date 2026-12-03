import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Camera, Image as ImageIcon, Sparkles, Check } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SHADOWS } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useListings } from '../../context/ListingsContext';
import { triggerHaptic } from '../../lib/haptics';
import { uploadToSupabaseStorage } from '../../lib/storage';
import { ASSAM_DISTRICT_CENTROIDS } from '../../lib/location';

export default function AddProductScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, t } = useLanguage();
  const { sellerProfile } = useAuth();
  const { categories, addNewListing } = useListings();

  const [titleEn, setTitleEn] = useState('');
  const [titleAs, setTitleAs] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descAs, setDescAs] = useState('');
  const [categoryId, setCategoryId] = useState('c1');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('kg');
  const [stock, setStock] = useState('');
  const [isOrganic, setIsOrganic] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    triggerHaptic('light');
    try {
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            language === 'as' ? 'কেমেৰাৰ অনুমতি প্ৰয়োজন' : 'Camera Permission Required',
            language === 'as'
              ? 'ছবি তুলিবলৈ অনুগ্ৰহ কৰি কেমেৰাৰ অনুমতি দিয়ক।'
              : 'Please allow camera access to take a product photo.'
          );
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            language === 'as' ? 'গেলাৰীৰ অনুমতি প্ৰয়োজন' : 'Photo Library Permission Required',
            language === 'as'
              ? 'ছবি বাছনি কৰিবলৈ অনুগ্ৰহ কৰি গেলাৰীৰ অনুমতি দিয়ক।'
              : 'Please allow photo library access to pick a product photo.'
          );
          return;
        }
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
            base64: true,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
            base64: true,
          });

      if (!result.canceled && result.assets[0]?.uri) {
        const asset = result.assets[0];
        setImageUrl(asset.uri);
        setIsUploading(true);
        const uploadedUrl = await uploadToSupabaseStorage(
          'product-images',
          asset.uri,
          'products',
          { base64: asset.base64, mimeType: asset.mimeType }
        );
        setImageUrl(uploadedUrl);
        setIsUploading(false);
      }
    } catch (e) {
      console.warn('Image pick error:', e);
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!titleEn || !price) return;
    triggerHaptic('success');
    setIsSubmitting(true);

    const selectedCat = categories.find((c) => c.id === categoryId);

    await addNewListing({
      seller_id: sellerProfile?.id || 's1',
      seller_name: sellerProfile?.business_name || 'Pragjyotishpur Mahila SHG',
      seller_phone: '+91 94350 12345',
      seller_type: sellerProfile?.seller_type || 'individual',
      category_id: categoryId,
      category_name_en: selectedCat?.name_en || 'Vegetables',
      category_name_as: selectedCat?.name_as || 'শাক-পাচলি',
      title_en: titleEn,
      title_as: titleAs,
      description_en: descEn,
      description_as: descAs,
      price: parseFloat(price) || 50,
      unit,
      stock: parseInt(stock, 10) || 10,
      image_url: imageUrl,
      lat: ASSAM_DISTRICT_CENTROIDS[sellerProfile?.district || 'Darrang']?.lat || 26.435,
      lng: ASSAM_DISTRICT_CENTROIDS[sellerProfile?.district || 'Darrang']?.lng || 92.03,
      village: sellerProfile?.village || 'Deomornoi',
      district: sellerProfile?.district || 'Darrang',
      rating: 5.0,
      status: 'active',
      is_organic: isOrganic,
    });

    setIsSubmitting(false);
    router.replace('/seller/products');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: COLORS.background }}
    >
      <View style={[styles.topHeader, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            triggerHaptic('light');
            router.back();
          }}
        >
          <ArrowLeft size={20} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('addProduct')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Photo Upload Box */}
        <Text style={styles.label}>Product Image (ম’বাইল ফটো)</Text>
        <View style={styles.imageUploadCard}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.previewImage}
              resizeMode="cover"
              onError={() => setImageUrl('')}
            />
          ) : (
            <View style={styles.emptyPreviewBox}>
              <Camera size={28} color={COLORS.primary} />
              <Text style={styles.emptyPreviewText}>
                {language === 'as' ? 'সামগ্ৰীৰ ছবি যোগ কৰক' : 'Tap Camera or Gallery to add a photo'}
              </Text>
            </View>
          )}
          {isUploading && (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.uploadingText}>Uploading to Supabase...</Text>
            </View>
          )}
          <View style={styles.imageActions}>
            <TouchableOpacity
              style={styles.imgBtn}
              onPress={() => pickImage(true)}
              disabled={isUploading}
            >
              <Camera size={16} color={COLORS.primary} />
              <Text style={styles.imgBtnText}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.imgBtn}
              onPress={() => pickImage(false)}
              disabled={isUploading}
            >
              <ImageIcon size={16} color={COLORS.primary} />
              <Text style={styles.imgBtnText}>Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* English Title */}
        <Text style={styles.label}>Product Name (English)</Text>
        <TextInput
          style={styles.input}
          value={titleEn}
          onChangeText={setTitleEn}
          placeholder="e.g. Kola Joha Aromatic Rice"
          placeholderTextColor={COLORS.textMuted}
        />

        {/* Assamese Title */}
        <Text style={styles.label}>সামগ্ৰীৰ নাম (অসমীয়া)</Text>
        <TextInput
          style={styles.input}
          value={titleAs}
          onChangeText={setTitleAs}
          placeholder="যেনে: সুগন্ধি ক’লা জোহা চাউল"
          placeholderTextColor={COLORS.textMuted}
        />

        {/* Category Picker Chips */}
        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {categories.map((cat) => {
            const isSelected = categoryId === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catChip, isSelected && styles.selectedCatChip]}
                onPress={() => {
                  triggerHaptic('light');
                  setCategoryId(cat.id);
                }}
              >
                <Text style={[styles.catChipText, isSelected && styles.selectedCatText]}>
                  {language === 'as' ? cat.name_as : cat.name_en}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Price & Unit & Stock */}
        <View style={styles.rowInputs}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Price (₹)</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder="120"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Unit</Text>
            <TextInput
              style={styles.input}
              value={unit}
              onChangeText={setUnit}
              placeholder="kg / piece / pack"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Stock</Text>
            <TextInput
              style={styles.input}
              value={stock}
              onChangeText={setStock}
              keyboardType="numeric"
              placeholder="45"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
        </View>

        {/* Organic Switch */}
        <View style={styles.switchRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Sparkles size={16} color={COLORS.primary} />
            <Text style={styles.switchLabel}>
              {language === 'as' ? 'থলুৱা জৈৱিক (Organic / Chemical-free)' : 'Local Organic / Chemical-free'}
            </Text>
          </View>
          <Switch
            value={isOrganic}
            onValueChange={setIsOrganic}
            trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
            thumbColor={isOrganic ? COLORS.primary : '#FFFFFF'}
          />
        </View>

        {/* English Description */}
        <Text style={styles.label}>Description (English)</Text>
        <TextInput
          style={[styles.input, { height: 70 }]}
          multiline
          value={descEn}
          onChangeText={setDescEn}
          placeholder="Describe harvest method, freshness, origin village..."
          placeholderTextColor={COLORS.textMuted}
        />

        {/* Assamese Description */}
        <Text style={styles.label}>বিৱৰণ (অসমীয়া)</Text>
        <TextInput
          style={[styles.input, { height: 70 }]}
          multiline
          value={descAs}
          onChangeText={setDescAs}
          placeholder="উৎপাদনৰ পদ্ধতি, সতেজতা, খেতিৰ তথ্য..."
          placeholderTextColor={COLORS.textMuted}
        />

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          activeOpacity={0.88}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Check size={18} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>
                {language === 'as' ? 'সামগ্ৰী তালিকাভুক্ত কৰক' : 'Publish to Hyperlocal Feed'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  content: {
    padding: 20,
    gap: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  imageUploadCard: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 160,
  },
  emptyPreviewBox: {
    width: '100%',
    height: 140,
    backgroundColor: COLORS.softSage,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyPreviewText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadingText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  imageActions: {
    flexDirection: 'row',
    padding: 10,
    gap: 10,
    backgroundColor: COLORS.surface,
  },
  imgBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 8,
    borderRadius: 8,
  },
  imgBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  catScroll: {
    marginVertical: 4,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  selectedCatChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  selectedCatText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 12,
    marginVertical: 4,
  },
  switchLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 16,
    ...SHADOWS.sm,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
