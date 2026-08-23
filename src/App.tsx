import { useEffect, useMemo, useRef } from "react";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppNavigator } from "./navigation/AppNavigator";
import { useCategoryStore } from "./stores/useCategoryStore";
import { useReceiptsStore } from "./stores/useReceiptsStore";
import { useSettingsStore } from "./stores/useSettingsStore";
import { useSubscriptionStore } from "./stores/useSubscriptionStore";
import { isAdsRuntimeSupported, shouldUseTestAds } from "./constants/ads";
import {
  refreshNotificationPermissionStatus,
  syncManagedReceiptReminders
} from "./services/notificationService";

export default function AppRoot() {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const settingsHydrated = useSettingsStore((state) => state.hasHydrated);
  const receiptsHydrated = useReceiptsStore((state) => state.hasHydrated);
  const subscriptionHydrated = useSubscriptionStore((state) => state.hasHydrated);
  const ensureOfferWindow = useSettingsStore((state) => state.ensureOfferWindow);
  const languageCode = useSettingsStore((state) => state.languageCode);
  const remindersEnabled = useSettingsStore((state) => state.remindersEnabled);
  const setNotificationPermissionStatus = useSettingsStore(
    (state) => state.setNotificationPermissionStatus
  );
  const setLastReminderSyncAt = useSettingsStore((state) => state.setLastReminderSyncAt);
  const receipts = useReceiptsStore((state) => state.receipts);
  const isPro = useSubscriptionStore((state) => state.isPro);
  const lastSyncSignature = useRef<string>("");

  useEffect(() => {
    if (!isAdsRuntimeSupported) {
      return;
    }

    const initializeAds = async () => {
      try {
        const adsPackage = require("react-native-google-mobile-ads") as
          | {
              default?: () => {
                setRequestConfiguration: (config: {
                  testDeviceIdentifiers: string[];
                }) => Promise<void>;
                initialize: () => Promise<unknown>;
              };
            }
          | (() => {
              setRequestConfiguration: (config: {
                testDeviceIdentifiers: string[];
              }) => Promise<void>;
              initialize: () => Promise<unknown>;
            });

        const mobileAds =
          typeof adsPackage === "function" ? adsPackage : adsPackage.default;

        if (!mobileAds) {
          return;
        }

        if (shouldUseTestAds) {
          await mobileAds().setRequestConfiguration({
            testDeviceIdentifiers: ["EMULATOR"]
          });
        }

        await mobileAds().initialize();
      } catch (error) {
        if (__DEV__) {
          console.warn("Google Mobile Ads failed to initialize.", error);
        }
      }
    };

    void initializeAds();
  }, []);

  useEffect(() => {
    useCategoryStore.getState().ensureDefaults();
    ensureOfferWindow();
  }, [ensureOfferWindow]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(themeMode === "dark" ? "#020617" : "#f8fafc").catch(
      () => undefined
    );
  }, [themeMode]);

  const reminderSyncSignature = useMemo(
    () =>
      JSON.stringify({
        remindersEnabled,
        languageCode,
        isPro,
        receipts: receipts.map((receipt) => ({
          id: receipt.id,
          title: receipt.title,
          type: receipt.type,
          billDueDate: receipt.billDueDate,
          warrantyExpiryDate: receipt.warrantyExpiryDate
        }))
      }),
    [isPro, languageCode, receipts, remindersEnabled]
  );

  useEffect(() => {
    if (!settingsHydrated || !receiptsHydrated || !subscriptionHydrated) {
      return;
    }

    if (lastSyncSignature.current === reminderSyncSignature) {
      return;
    }

    let cancelled = false;

    const syncReminders = async () => {
      const permissionStatus = await refreshNotificationPermissionStatus();
      if (cancelled) return;

      setNotificationPermissionStatus(permissionStatus);
      await syncManagedReceiptReminders({
        receipts,
        remindersEnabled,
        languageCode,
        isPro,
        permissionStatus
      });

      if (cancelled) return;
      lastSyncSignature.current = reminderSyncSignature;
      setLastReminderSyncAt(new Date().toISOString());
    };

    void syncReminders();

    return () => {
      cancelled = true;
    };
  }, [
    isPro,
    languageCode,
    receipts,
    receiptsHydrated,
    reminderSyncSignature,
    remindersEnabled,
    setLastReminderSyncAt,
    setNotificationPermissionStatus,
    settingsHydrated,
    subscriptionHydrated
  ]);

  return (
    <SafeAreaProvider>
      <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
      <AppNavigator />
    </SafeAreaProvider>
  );
}
