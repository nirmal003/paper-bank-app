import * as DocumentPicker from "expo-document-picker";
import * as Sharing from "expo-sharing";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { ReactNode, useMemo, useState } from "react";

import { RootStackParamList } from "../navigation/AppNavigator";
import { CURRENCIES } from "../constants/currencies";
import { FREE_CATEGORY_LIMIT } from "../constants/appConfig";
import { SelectionModal } from "../components/SelectionModal";
import { PrimaryButton } from "../components/PrimaryButton";
import { NativeAdCard } from "../components/NativeAdCard";
import { isAdsEnabled } from "../constants/ads";
import {
  materializeImportedBackup,
  createPortableBackupSnapshot
} from "../utils/backup";
import { useCategoryStore } from "../stores/useCategoryStore";
import { useReceiptsStore } from "../stores/useReceiptsStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { readJsonFile, writeJsonExport } from "../utils/files";
import {
  requestNotificationPermission
} from "../services/notificationService";
import { cn } from "../utils/cn";
import { isExpoGo } from "../constants/ads";
import { useI18n } from "../hooks/useI18n";
import {
  getCloudBackupDescription,
  hasPremiumFeature
} from "../utils/premium";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

function SettingsRow({
  title,
  subtitle,
  value,
  isDark,
  onPress,
  trailing,
  disabled
}: {
  title: string;
  subtitle?: string;
  value?: string;
  isDark: boolean;
  onPress?: () => void;
  trailing?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <Pressable
      className={cn(
        "rounded-3xl border p-4",
        disabled && "opacity-60",
        isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
      )}
      onPress={onPress}
      disabled={!onPress || disabled}
    >
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Text className={cn("text-base font-semibold", isDark ? "text-white" : "text-slate-950")}>
            {title}
          </Text>
          {subtitle ? (
            <Text className={cn("mt-1 text-sm leading-6", isDark ? "text-slate-400" : "text-slate-500")}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {value ? (
          <Text className={cn("text-sm font-medium", isDark ? "text-slate-300" : "text-slate-600")}>
            {value}
          </Text>
        ) : null}
        {trailing ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={isDark ? "#94a3b8" : "#64748b"} /> : null)}
      </View>
    </Pressable>
  );
}

export function SettingsScreen({ navigation }: Props) {
  const { supportedLanguages } = useI18n();
  const themeMode = useSettingsStore((state) => state.themeMode);
  const toggleTheme = useSettingsStore((state) => state.toggleTheme);
  const languageCode = useSettingsStore((state) => state.languageCode);
  const setLanguageCode = useSettingsStore((state) => state.setLanguageCode);
  const currencyCode = useSettingsStore((state) => state.currencyCode);
  const currencySymbol = useSettingsStore((state) => state.currencySymbol);
  const setCurrency = useSettingsStore((state) => state.setCurrency);
  const selectedHomeTab = useSettingsStore((state) => state.selectedHomeTab);
  const receiptViewMode = useSettingsStore((state) => state.receiptViewMode);
  const resetOnboarding = useSettingsStore((state) => state.resetOnboarding);
  const remindersEnabled = useSettingsStore((state) => state.remindersEnabled);
  const notificationPermissionStatus = useSettingsStore(
    (state) => state.notificationPermissionStatus
  );
  const lastReminderSyncAt = useSettingsStore((state) => state.lastReminderSyncAt);
  const setRemindersEnabled = useSettingsStore((state) => state.setRemindersEnabled);
  const setNotificationPermissionStatus = useSettingsStore(
    (state) => state.setNotificationPermissionStatus
  );
  const applyImportedSettings = useSettingsStore((state) => state.applyImportedSnapshot);
  const receipts = useReceiptsStore((state) => state.receipts);
  const importSnapshot = useReceiptsStore((state) => state.importSnapshot);
  const clearAll = useReceiptsStore((state) => state.clearAll);
  const categories = useCategoryStore((state) => state.categories);
  const replaceAllCategories = useCategoryStore((state) => state.replaceAll);
  const isPro = useSubscriptionStore((state) => state.isPro);
  const plan = useSubscriptionStore((state) => state.plan);
  const trialEndsAt = useSubscriptionStore((state) => state.trialEndsAt);
  const activatePlan = useSubscriptionStore((state) => state.activatePlan);
  const disablePro = useSubscriptionStore((state) => state.disablePro);
  const applyImportedSubscription = useSubscriptionStore(
    (state) => state.applyImportedSnapshot
  );
  const isDark = themeMode === "dark";
  const showNativeAd = !isPro && isAdsEnabled;

  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);
  const [busyAction, setBusyAction] = useState<
    "export" | "import" | "notifications" | null
  >(null);

  const languageOptions = useMemo(
    () =>
      Object.entries(supportedLanguages).map(
        ([code, label]) => `${code.toUpperCase()} · ${label}`
      ),
    [supportedLanguages]
  );

  const selectedLanguageLabel = languageOptions.find((item) =>
    item.startsWith(languageCode.toUpperCase())
  );

  const currencyOptions = CURRENCIES.map(
    (item) => `${item.code} · ${item.name} (${item.symbol})`
  );
  const selectedCurrencyLabel = currencyOptions.find((item) =>
    item.startsWith(currencyCode)
  );

  const remindersSubtitle = useMemo(() => {
    const strategy = isPro
      ? "Pro adds 7-day bill alerts plus 2-month and 1-month warranty heads-up."
      : "Free includes 1-day bill alerts and 2-day warranty expiry alerts.";

    if (notificationPermissionStatus === "denied") {
      return `${strategy} Notifications are blocked in system settings.`;
    }

    if (isExpoGo) {
      return `${strategy} Expo Go cannot test this reliably on Android. Use a development build for reminders.`;
    }

    if (!remindersEnabled) {
      return `${strategy} Turn this on to schedule local reminders on this device.`;
    }

    if (lastReminderSyncAt) {
      return `${strategy} Last synced ${new Date(lastReminderSyncAt).toLocaleString(languageCode)}.`;
    }

    return `${strategy} Reminder schedules update automatically when records change.`;
  }, [
    isPro,
    languageCode,
    lastReminderSyncAt,
    notificationPermissionStatus,
    remindersEnabled
  ]);

  const exportData = async () => {
    setBusyAction("export");

    try {
      const snapshot = await createPortableBackupSnapshot({
        receipts,
        categories,
        settings: {
          themeMode,
          languageCode,
          currencyCode,
          currencySymbol,
          selectedHomeTab,
          receiptViewMode,
          remindersEnabled
        },
        subscription: {
          isPro,
          plan,
          trialEndsAt
        }
      });

      const payload = JSON.stringify(snapshot, null, 2);
      const exportUri = await writeJsonExport("paper-bank-backup.json", payload);

      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Export ready", `Saved portable backup to ${exportUri}`);
        return;
      }

      await Sharing.shareAsync(exportUri);
    } catch (error) {
      Alert.alert(
        "Export failed",
        error instanceof Error ? error.message : "Unable to create the backup file."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const importData = async () => {
    setBusyAction("import");

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true
      });

      if (result.canceled) return;

      const raw = await readJsonFile(result.assets[0].uri);
      const parsed = JSON.parse(raw);
      const imported = await materializeImportedBackup(parsed);

      await importSnapshot(imported.receipts);

      if (imported.categories) {
        replaceAllCategories(imported.categories);
      }

      if (imported.settings) {
        applyImportedSettings(imported.settings);
      }

      if (imported.subscription) {
        applyImportedSubscription(imported.subscription);
      }

      const importNotes = [];
      if (imported.restoredEmbeddedAttachments) {
        importNotes.push("Embedded files were restored locally.");
      }
      if (imported.usedLegacyAttachmentPaths) {
        importNotes.push(
          "This backup uses an older path-based format, so some attachments may only work on the original device."
        );
      }

      Alert.alert(
        "Import complete",
        importNotes.length > 0
          ? importNotes.join(" ")
          : "Receipts, categories, settings, and subscription state were restored."
      );
    } catch (error) {
      Alert.alert(
        "Import failed",
        error instanceof Error ? error.message : "Unable to restore from this file."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleReminderToggle = async (value: boolean) => {
    if (!value) {
      setRemindersEnabled(false);
      return;
    }

    setBusyAction("notifications");

    try {
      if (isExpoGo) {
        setRemindersEnabled(false);
        Alert.alert(
          "Use a development build",
          "Expo Go on Android cannot fully support notifications for this app. Install a development build to test reminders."
        );
        return;
      }

      const permissionState = await requestNotificationPermission();
      setNotificationPermissionStatus(permissionState);

      if (permissionState === "granted") {
        setRemindersEnabled(true);
        return;
      }

      setRemindersEnabled(false);

      if (permissionState === "denied") {
        Alert.alert(
          "Notifications blocked",
          "Enable notifications in your device settings to keep bill and warranty reminders active.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open settings",
              onPress: () => {
                void Linking.openSettings();
              }
            }
          ]
        );
        return;
      }

      Alert.alert(
        "Permission needed",
        "Allow notifications to schedule local bill and warranty reminders."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDriveBackupTap = () => {
    if (!hasPremiumFeature("cloudBackup", isPro)) {
      navigation.navigate("Subscription", { returnTo: "Settings" });
      return;
    }

    Alert.alert(
      "Google Drive backup",
      "Portable local backups are live. Cloud sync is the next native integration pass."
    );
  };

  const confirmClearData = () => {
    Alert.alert("Delete all data", "This clears every local receipt and attachment file.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete everything",
        style: "destructive",
        onPress: async () => {
          await clearAll();
        }
      }
    ]);
  };

  return (
    <SafeAreaView className={cn("flex-1", isDark ? "bg-slate-950" : "bg-slate-50")}>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={isDark ? "#ffffff" : "#0f172a"}
          />
        </Pressable>
        <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
          Settings
        </Text>
        <View className="w-5" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-6">
          <View
            className={cn(
              "rounded-[28px] p-5",
              isDark ? "bg-brand-950" : "bg-brand-600"
            )}
          >
            <Text className="text-xl font-bold text-white">
              {isPro ? "Pro is active" : "Upgrade to Pro"}
            </Text>
            <Text className="mt-2 text-sm leading-6 text-white/80">
              {isPro
                ? "All receipt limits are unlocked locally in this migrated app build."
                : "Multiple attachments, unlimited records, and backup-ready flows live behind Pro."}
            </Text>
            <View className="mt-4 gap-3">
              {isPro ? (
                <PrimaryButton label="Disable Pro access" variant="secondary" onPress={disablePro} />
              ) : (
                <>
                  <PrimaryButton
                    label="Open subscription screen"
                    onPress={() => navigation.navigate("Subscription", { returnTo: "Settings" })}
                  />
                  <PrimaryButton
                    label="Enable annual Pro directly"
                    variant="secondary"
                    onPress={() => activatePlan("annual")}
                  />
                </>
              )}
            </View>
          </View>

          {showNativeAd ? <NativeAdCard isDark={isDark} /> : null}

          <View className="gap-3">
            <Text className={cn("text-sm font-semibold uppercase tracking-[1px]", isDark ? "text-slate-500" : "text-slate-400")}>
              App
            </Text>
            <SettingsRow
              title="Dark mode"
              subtitle="Switch between the light and dark app themes."
              isDark={isDark}
              trailing={
                <Switch
                  value={isDark}
                  onValueChange={toggleTheme}
                  trackColor={{ false: "#cbd5e1", true: "#1a6ff5" }}
                />
              }
            />
            <SettingsRow
              title="Language"
              value={selectedLanguageLabel?.split(" · ")[0]}
              subtitle="Uses the Flutter app translation bundle copied into this React Native app."
              isDark={isDark}
              onPress={() => setLanguageModalVisible(true)}
            />
            <SettingsRow
              title="Currency"
              value={`${currencyCode} ${currencySymbol}`}
              subtitle="Used for warranty and bill amount formatting."
              isDark={isDark}
              onPress={() => setCurrencyModalVisible(true)}
            />
            <SettingsRow
              title="Manage warranty categories"
              subtitle={`Free plan supports up to ${FREE_CATEGORY_LIMIT} custom categories per type.`}
              isDark={isDark}
              onPress={() => navigation.navigate("CategoryManager", { receiptType: "warranty" })}
            />
            <SettingsRow
              title="Manage bill categories"
              isDark={isDark}
              onPress={() => navigation.navigate("CategoryManager", { receiptType: "bill" })}
            />
            <SettingsRow
              title="Manage document categories"
              isDark={isDark}
              onPress={() => navigation.navigate("CategoryManager", { receiptType: "docs" })}
            />
          </View>

          <View className="gap-3">
            <Text className={cn("text-sm font-semibold uppercase tracking-[1px]", isDark ? "text-slate-500" : "text-slate-400")}>
              Data and backup
            </Text>
            <SettingsRow
              title="Export data"
              subtitle="Creates a portable JSON backup with embedded attachments, categories, app settings, and subscription state."
              isDark={isDark}
              onPress={exportData}
              disabled={busyAction !== null}
              trailing={
                busyAction === "export" ? (
                  <ActivityIndicator color="#1a6ff5" />
                ) : undefined
              }
            />
            <SettingsRow
              title="Import data"
              subtitle="Restores portable backups and still accepts older migration exports."
              isDark={isDark}
              onPress={importData}
              disabled={busyAction !== null}
              trailing={
                busyAction === "import" ? (
                  <ActivityIndicator color="#1a6ff5" />
                ) : undefined
              }
            />
            <SettingsRow
              title="Google Drive backup"
              subtitle={getCloudBackupDescription(isPro)}
              isDark={isDark}
              value={isPro ? "Pro" : "Upgrade"}
              onPress={handleDriveBackupTap}
            />
            <SettingsRow
              title="Reminder notifications"
              subtitle={remindersSubtitle}
              isDark={isDark}
              onPress={() => {
                void handleReminderToggle(!remindersEnabled);
              }}
              disabled={busyAction === "notifications"}
              trailing={
                busyAction === "notifications" ? (
                  <ActivityIndicator color="#1a6ff5" />
                ) : (
                  <Switch
                    value={remindersEnabled}
                    onValueChange={(value) => {
                      void handleReminderToggle(value);
                    }}
                    trackColor={{ false: "#cbd5e1", true: "#1a6ff5" }}
                  />
                )
              }
            />
          </View>

          <View className="gap-3">
            <Text className={cn("text-sm font-semibold uppercase tracking-[1px]", isDark ? "text-slate-500" : "text-slate-400")}>
              Legal and lifecycle
            </Text>
            <SettingsRow
              title="Privacy policy"
              isDark={isDark}
              onPress={() => navigation.navigate("Legal", { kind: "privacy" })}
            />
            <SettingsRow
              title="Terms of service"
              isDark={isDark}
              onPress={() => navigation.navigate("Legal", { kind: "terms" })}
            />
            <SettingsRow
              title="Restart onboarding"
              subtitle="Resets the first-launch flow so you can test it again."
              isDark={isDark}
              onPress={() => {
                resetOnboarding();
                navigation.reset({ index: 0, routes: [{ name: "Boot" }] });
              }}
            />
            <SettingsRow
              title="Delete all local data"
              subtitle="Clears every receipt plus the stored attachment files."
              isDark={isDark}
              onPress={confirmClearData}
            />
          </View>
        </View>
      </ScrollView>

      <SelectionModal
        visible={languageModalVisible}
        title="Choose language"
        options={languageOptions}
        selectedValue={selectedLanguageLabel}
        isDark={isDark}
        onSelect={(value) => {
          const code = value.split(" · ")[0].toLowerCase();
          setLanguageCode(code);
        }}
        onClose={() => setLanguageModalVisible(false)}
      />

      <SelectionModal
        visible={currencyModalVisible}
        title="Choose currency"
        options={currencyOptions}
        selectedValue={selectedCurrencyLabel}
        isDark={isDark}
        onSelect={(value) => {
          const code = value.split(" · ")[0];
          const currency = CURRENCIES.find((item) => item.code === code);
          if (currency) {
            setCurrency(currency.code, currency.symbol);
          }
        }}
        onClose={() => setCurrencyModalVisible(false)}
      />
    </SafeAreaView>
  );
}

