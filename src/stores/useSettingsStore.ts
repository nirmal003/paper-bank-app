import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { OFFER_WINDOW_HOURS } from "../constants/appConfig";
import { BackupSettingsSnapshot } from "../types/backup";
import { HomeTab, ReceiptViewMode } from "../types/receipt";
import { NotificationPermissionState } from "../services/notificationService";

type ThemeMode = "light" | "dark";

interface SettingsState {
  themeMode: ThemeMode;
  languageCode: string;
  currencyCode: string;
  currencySymbol: string;
  appLaunched: boolean;
  quickStartCompleted: boolean;
  quickStartDismissed: boolean;
  selectedHomeTab: HomeTab;
  receiptViewMode: ReceiptViewMode;
  offerEndsAt?: string;
  remindersEnabled: boolean;
  notificationPermissionStatus: NotificationPermissionState;
  lastReminderSyncAt?: string;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  toggleTheme: () => void;
  setLanguageCode: (languageCode: string) => void;
  setCurrency: (currencyCode: string, currencySymbol: string) => void;
  markAppLaunched: () => void;
  completeQuickStart: () => void;
  dismissQuickStart: () => void;
  setSelectedHomeTab: (tab: HomeTab) => void;
  cycleReceiptViewMode: () => void;
  resetOnboarding: () => void;
  ensureOfferWindow: () => void;
  setRemindersEnabled: (value: boolean) => void;
  setNotificationPermissionStatus: (value: NotificationPermissionState) => void;
  setLastReminderSyncAt: (value?: string) => void;
  applyImportedSnapshot: (snapshot: Partial<BackupSettingsSnapshot>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      themeMode: "light",
      languageCode: "en",
      currencyCode: "USD",
      currencySymbol: "$",
      appLaunched: false,
      quickStartCompleted: false,
      quickStartDismissed: false,
      selectedHomeTab: "warranty",
      receiptViewMode: "compact",
      offerEndsAt: undefined,
      remindersEnabled: false,
      notificationPermissionStatus: "unknown",
      lastReminderSyncAt: undefined,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      toggleTheme: () =>
        set((state) => ({
          themeMode: state.themeMode === "light" ? "dark" : "light"
        })),
      setLanguageCode: (languageCode) => set({ languageCode }),
      setCurrency: (currencyCode, currencySymbol) =>
        set({
          currencyCode,
          currencySymbol
        }),
      markAppLaunched: () => set({ appLaunched: true }),
      completeQuickStart: () => set({ quickStartCompleted: true }),
      dismissQuickStart: () => set({ quickStartDismissed: true }),
      setSelectedHomeTab: (selectedHomeTab) => set({ selectedHomeTab }),
      cycleReceiptViewMode: () =>
        set((state) => ({
          receiptViewMode:
            state.receiptViewMode === "compact"
              ? "grid"
              : state.receiptViewMode === "grid"
                ? "cards"
                : "compact"
        })),
      resetOnboarding: () =>
        set({
          appLaunched: false,
          quickStartCompleted: false,
          quickStartDismissed: false
        }),
      ensureOfferWindow: () => {
        if (get().offerEndsAt) return;
        set({
          offerEndsAt: new Date(Date.now() + OFFER_WINDOW_HOURS * 60 * 60 * 1000).toISOString()
        });
      },
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),
      setNotificationPermissionStatus: (notificationPermissionStatus) =>
        set({ notificationPermissionStatus }),
      setLastReminderSyncAt: (lastReminderSyncAt) => set({ lastReminderSyncAt }),
      applyImportedSnapshot: (snapshot) =>
        set((state) => ({
          themeMode: snapshot.themeMode ?? state.themeMode,
          languageCode: snapshot.languageCode ?? state.languageCode,
          currencyCode: snapshot.currencyCode ?? state.currencyCode,
          currencySymbol: snapshot.currencySymbol ?? state.currencySymbol,
          selectedHomeTab: snapshot.selectedHomeTab ?? state.selectedHomeTab,
          receiptViewMode: snapshot.receiptViewMode ?? state.receiptViewMode,
          remindersEnabled: snapshot.remindersEnabled ?? state.remindersEnabled
        }))
    }),
    {
      name: "receipt-box-settings",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hasHydrated, setHasHydrated, ...rest }) => rest,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
