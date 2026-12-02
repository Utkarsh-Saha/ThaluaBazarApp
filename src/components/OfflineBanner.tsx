import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WifiOff, RefreshCw, CheckCircle2, Wifi, ZapOff } from 'lucide-react-native';
import { COLORS, RADIUS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { offlineSyncManager, NetworkState } from '../lib/offlineSync';
import { triggerHaptic } from '../lib/haptics';

export const OfflineBanner: React.FC = () => {
  const { language } = useLanguage();
  const [netState, setNetState] = useState<NetworkState>(offlineSyncManager.networkState);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [justSynced, setJustSynced] = useState<boolean>(false);

  useEffect(() => {
    const unsubNet = offlineSyncManager.subscribeToNetwork((state) => {
      setNetState(state);
    });

    const unsubQueue = offlineSyncManager.subscribeToQueue((count) => {
      setPendingCount(count);
    });

    return () => {
      unsubNet();
      unsubQueue();
    };
  }, []);

  const handleManualSync = async () => {
    triggerHaptic('medium');
    setIsSyncing(true);
    try {
      const isConnected = await offlineSyncManager.checkConnectivity();
      if (isConnected) {
        const res = await offlineSyncManager.processSyncQueue();
        if (res.synced > 0) {
          triggerHaptic('success');
          setJustSynced(true);
          setTimeout(() => setJustSynced(false), 3000);
        }
      } else {
        triggerHaptic('error');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleTurnOffManualOffline = async () => {
    triggerHaptic('medium');
    await offlineSyncManager.setManualOfflineMode(false);
  };

  const shouldShow =
    justSynced ||
    netState.isManualOffline ||
    !netState.isOnline ||
    netState.signalQuality === 'low' ||
    pendingCount > 0;

  if (!shouldShow) {
    return null;
  }

  if (justSynced) {
    return (
      <View style={[styles.bannerContainer, styles.successContainer]}>
        <CheckCircle2 size={15} color={COLORS.primary} />
        <Text style={styles.successText}>
          {language === 'as' ? 'অফলাইন কাৰ্যকলাপ সফলভাৱে সংমিশ্ৰিত হ’ল!' : 'Offline changes synced with cloud!'}
        </Text>
      </View>
    );
  }

  // 1. User explicitly enabled manual offline mode
  if (netState.isManualOffline) {
    return (
      <View style={[styles.bannerContainer, styles.manualOfflineContainer]}>
        <View style={styles.leftCol}>
          <ZapOff size={16} color={COLORS.primary} />
          <View style={styles.textCol}>
            <Text style={[styles.bannerTitle, { color: COLORS.primary }]}>
              {language === 'as' ? 'অফলাইন মোড (অন কৰা আছে)' : 'Manual Offline Mode (Active)'}
            </Text>
            <Text style={styles.bannerSubtitle}>
              {language === 'as'
                ? 'আপুনি অফলাইন মোড অন কৰি ৰাখিছে। স্থানীয় তথ্য ব্যৱহাৰ হৈছে।'
                : 'Offline mode is enabled by you. Browsing local cached produce.'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.syncBtn, styles.syncBtnActive]}
          onPress={handleTurnOffManualOffline}
          activeOpacity={0.8}
        >
          <Text style={styles.syncBtnText}>
            {language === 'as' ? 'অফ কৰক' : 'Turn Off'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 2. Real offline (no connection)
  if (!netState.isOnline) {
    return (
      <View style={[styles.bannerContainer, styles.offlineContainer]}>
        <View style={styles.leftCol}>
          <WifiOff size={16} color={COLORS.error} />
          <View style={styles.textCol}>
            <Text style={[styles.bannerTitle, styles.offlineTitle]}>
              {language === 'as' ? 'ইণ্টাৰনেট বিচ্ছিন্ন (Offline)' : 'No Internet Connection'}
            </Text>
            <Text style={styles.bannerSubtitle}>
              {language === 'as'
                ? 'সংৰক্ষিত স্থানীয় সামগ্ৰী প্ৰদৰ্শিত হৈছে। নেটৱৰ্ক আহিলে সংমিশ্ৰিত হ’ব।'
                : 'Showing saved local produce. Any actions will sync once reconnected.'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.syncBtn, styles.syncBtnRetry]}
          onPress={handleManualSync}
          disabled={isSyncing}
          activeOpacity={0.8}
        >
          {isSyncing ? (
            <ActivityIndicator size="small" color={COLORS.textInverse} />
          ) : (
            <Text style={styles.syncBtnText}>
              {language === 'as' ? 'পুনৰ পৰীক্ষা' : 'Retry'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  // 3. Low/Weak signal detected
  if (netState.signalQuality === 'low') {
    return (
      <View style={[styles.bannerContainer, styles.pendingSyncContainer]}>
        <View style={styles.leftCol}>
          <Wifi size={16} color={COLORS.goldDark} />
          <View style={styles.textCol}>
            <Text style={[styles.bannerTitle, styles.pendingTitle]}>
              {language === 'as' ? 'দুৰ্বল নেটৱৰ্ক সংকেত (Weak Signal)' : 'Weak / Slow Signal Detected'}
            </Text>
            <Text style={styles.bannerSubtitle}>
              {language === 'as'
                ? 'ইণ্টাৰনেট ধীৰ হৈছে। ক্ষিপ্ৰতাৰ বাবে কেচ ব্যৱহাৰ কৰা হৈছে।'
                : 'Connection is slow. Using local cache for smooth browsing.'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.syncBtn, styles.syncBtnActive]}
          onPress={handleManualSync}
          disabled={isSyncing}
          activeOpacity={0.8}
        >
          {isSyncing ? (
            <ActivityIndicator size="small" color={COLORS.textInverse} />
          ) : (
            <Text style={styles.syncBtnText}>
              {language === 'as' ? 'পৰীক্ষা' : 'Refresh'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  // 4. Pending Cloud Sync queue
  return (
    <View style={[styles.bannerContainer, styles.pendingSyncContainer]}>
      <View style={styles.leftCol}>
        <RefreshCw size={15} color={COLORS.goldDark} />
        <View style={styles.textCol}>
          <Text style={[styles.bannerTitle, styles.pendingTitle]}>
            {language === 'as' ? 'অসমাপ্ত অফলাইন কাৰ্য (Pending Sync)' : 'Pending Cloud Sync'}
          </Text>
          <Text style={styles.bannerSubtitle}>
            {`${pendingCount} ${language === 'as' ? 'টা কাৰ্য সংমিশ্ৰণৰ অপেক্ষাত আছে' : 'action(s) waiting to upload'}`}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.syncBtn, styles.syncBtnActive]}
        onPress={handleManualSync}
        disabled={isSyncing}
        activeOpacity={0.8}
      >
        {isSyncing ? (
          <ActivityIndicator size="small" color={COLORS.textInverse} />
        ) : (
          <Text style={styles.syncBtnText}>
            {language === 'as' ? 'সংমিশ্ৰণ' : 'Sync Now'}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  manualOfflineContainer: {
    backgroundColor: COLORS.softSage,
    borderColor: COLORS.successBorder,
  },
  offlineContainer: {
    backgroundColor: COLORS.errorLight,
    borderColor: COLORS.errorBorder,
  },
  pendingSyncContainer: {
    backgroundColor: COLORS.goldLight,
    borderColor: COLORS.warningBorder,
  },
  successContainer: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.successBorder,
    justifyContent: 'center',
    gap: 8,
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  textCol: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  offlineTitle: {
    color: COLORS.error,
  },
  pendingTitle: {
    color: COLORS.goldDark,
  },
  bannerSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  successText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  syncBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    minWidth: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncBtnActive: {
    backgroundColor: COLORS.primary,
  },
  syncBtnRetry: {
    backgroundColor: COLORS.error,
  },
  syncBtnText: {
    color: COLORS.textInverse,
    fontSize: 11,
    fontWeight: '700',
  },
});
