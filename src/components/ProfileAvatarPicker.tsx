import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon, Trash2, User as UserIcon, Store, X } from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';
import { UserRole } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { triggerHaptic } from '../lib/haptics';
import { uploadToSupabaseStorage } from '../lib/storage';

interface ProfileAvatarPickerProps {
  avatarUrl?: string;
  size?: number;
  role?: UserRole;
  showActionLabel?: boolean;
  onChangeAvatar: (url: string | null) => Promise<boolean>;
}

/**
 * Reusable circular profile avatar with camera/gallery upload, change, and removal modal.
 */
export const ProfileAvatarPicker: React.FC<ProfileAvatarPickerProps> = ({
  avatarUrl,
  size = 68,
  role = 'buyer',
  showActionLabel = false,
  onChangeAvatar,
}) => {
  const { language } = useLanguage();
  const [modalVisible, setModalVisible] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const hasAvatar = Boolean(avatarUrl && avatarUrl.trim().length > 0 && failedUri !== avatarUrl);
  const badgeSize = Math.max(20, Math.round(size * 0.36));
  const badgeIconSize = Math.max(11, Math.round(badgeSize * 0.52));

  const openPickerModal = () => {
    if (isUploading) return;
    triggerHaptic('light');
    setModalVisible(true);
  };

  const handleSelectImage = async (useCamera: boolean) => {
    triggerHaptic('light');
    try {
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            language === 'as' ? 'কেমেৰাৰ অনুমতি প্ৰয়োজন' : 'Camera Permission Required',
            language === 'as'
              ? 'প্ৰফাইল ফটো তুলিবলৈ অনুগ্ৰহ কৰি কেমেৰাৰ অনুমতি দিয়ক।'
              : 'Please allow camera access to take a profile photo.'
          );
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            language === 'as' ? 'গেলাৰীৰ অনুমতি প্ৰয়োজন' : 'Photo Library Permission Required',
            language === 'as'
              ? 'ফটো বাছনি কৰিবলৈ অনুগ্ৰহ কৰি গেলাৰীৰ অনুমতি দিয়ক।'
              : 'Please allow photo library access to select a profile picture.'
          );
          return;
        }
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
            base64: true,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
            base64: true,
          });

      if (!result.canceled && result.assets[0]?.uri) {
        const asset = result.assets[0];
        setModalVisible(false);
        setIsUploading(true);
        const uploadedUrl = await uploadToSupabaseStorage(
          'product-images',
          asset.uri,
          'avatars',
          { base64: asset.base64, mimeType: asset.mimeType }
        );
        await onChangeAvatar(uploadedUrl);
        triggerHaptic('success');
      }
    } catch (err) {
      console.warn('[ProfileAvatarPicker] Image selection failed:', err);
      triggerHaptic('error');
      Alert.alert(
        language === 'as' ? 'ফটো আপলোড বিফল' : 'Upload Failed',
        language === 'as'
          ? 'ফটো আপলোড কৰিব পৰা নগ’ল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।'
          : 'Could not update profile picture. Please try again.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    triggerHaptic('medium');
    setModalVisible(false);
    setIsUploading(true);
    try {
      await onChangeAvatar(null);
      triggerHaptic('success');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        onPress={openPickerModal}
        activeOpacity={0.85}
        disabled={isUploading}
        accessibilityRole="button"
        accessibilityLabel={
          hasAvatar
            ? language === 'as'
              ? 'প্ৰফাইল ফটো সলনি কৰক'
              : 'Change profile picture'
            : language === 'as'
            ? 'প্ৰফাইল ফটো আপলোড কৰক'
            : 'Upload profile picture'
        }
        style={[
          styles.avatarContainer,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      >
        {hasAvatar ? (
          <Image
            source={{ uri: avatarUrl }}
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
            }}
            resizeMode="cover"
            onError={() => setFailedUri(avatarUrl || null)}
          />
        ) : role === 'seller' ? (
          <Store size={Math.round(size * 0.46)} color={COLORS.primary} />
        ) : (
          <UserIcon size={Math.round(size * 0.46)} color={COLORS.primary} />
        )}

        {isUploading && (
          <View
            style={[
              styles.loadingOverlay,
              { borderRadius: size / 2 },
            ]}
          >
            <ActivityIndicator size="small" color={COLORS.textInverse} />
          </View>
        )}

        <View
          style={[
            styles.cameraBadge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
            },
          ]}
        >
          <Camera size={badgeIconSize} color={COLORS.textInverse} />
        </View>
      </TouchableOpacity>

      {showActionLabel && (
        <TouchableOpacity
          style={styles.actionPill}
          onPress={openPickerModal}
          disabled={isUploading}
          activeOpacity={0.8}
        >
          <Camera size={11} color={COLORS.primary} />
          <Text style={styles.actionPillText}>
            {hasAvatar
              ? language === 'as'
                ? 'ফটো সলনি'
                : 'Change Photo'
              : language === 'as'
              ? 'ফটো আপলোড'
              : 'Upload Photo'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Photo Options Bottom Sheet Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {hasAvatar
                  ? language === 'as'
                    ? 'প্ৰফাইল ফটো সলনি কৰক'
                    : 'Update Profile Photo'
                  : language === 'as'
                  ? 'প্ৰফাইল ফটো আপলোড কৰক'
                  : 'Upload Profile Photo'}
              </Text>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <X size={18} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {Platform.OS !== 'web' && (
              <TouchableOpacity
                style={styles.optionRow}
                onPress={() => handleSelectImage(true)}
                activeOpacity={0.8}
              >
                <View style={styles.optionIconBox}>
                  <Camera size={20} color={COLORS.primary} />
                </View>
                <View style={styles.optionTextCol}>
                  <Text style={styles.optionTitle}>
                    {language === 'as' ? 'কেমেৰাৰে ফটো তোলক' : 'Take Photo'}
                  </Text>
                  <Text style={styles.optionSub}>
                    {language === 'as'
                      ? 'এতিয়াই নতুন ফটো তোলক'
                      : 'Use your camera to capture a new photo'}
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.optionRow}
              onPress={() => handleSelectImage(false)}
              activeOpacity={0.8}
            >
              <View style={styles.optionIconBox}>
                <ImageIcon size={20} color={COLORS.freshLeaf} />
              </View>
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>
                  {language === 'as' ? 'গেলাৰীৰ পৰা বাছনি কৰক' : 'Choose from Gallery'}
                </Text>
                <Text style={styles.optionSub}>
                  {language === 'as'
                    ? 'আপোনাৰ ফোনৰ পৰা এখন ফটো বাছক'
                    : 'Select an existing image from your device'}
                </Text>
              </View>
            </TouchableOpacity>

            {hasAvatar && (
              <TouchableOpacity
                style={[styles.optionRow, styles.removeOptionRow]}
                onPress={handleRemovePhoto}
                activeOpacity={0.8}
              >
                <View style={[styles.optionIconBox, styles.removeIconBox]}>
                  <Trash2 size={20} color={COLORS.error} />
                </View>
                <View style={styles.optionTextCol}>
                  <Text style={[styles.optionTitle, { color: COLORS.error }]}>
                    {language === 'as' ? 'বৰ্তমান ফটো আঁতৰাওক' : 'Remove Current Photo'}
                  </Text>
                  <Text style={styles.optionSub}>
                    {language === 'as'
                      ? 'পূৰ্বনিৰ্ধাৰিত আইকনলৈ ঘূৰাই আনক'
                      : 'Revert back to default profile icon'}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  avatarContainer: {
    backgroundColor: COLORS.softSage,
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(36, 49, 43, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.softSage,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  actionPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(36, 49, 43, 0.48)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 10,
    ...SHADOWS.lg,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 8,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  removeOptionRow: {
    backgroundColor: COLORS.errorLight,
    borderColor: COLORS.errorBorder,
  },
  optionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.softSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeIconBox: {
    backgroundColor: COLORS.surface,
  },
  optionTextCol: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  optionSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
