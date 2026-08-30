import {
  ActivityIndicator,
  Image,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { useAssets } from "expo-asset";

import type { RootStackParamList } from "../navigation/AppNavigator";
import { APP_NAME } from "../constants/appConfig";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useReceiptsStore } from "../stores/useReceiptsStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { useCategoryStore } from "../stores/useCategoryStore";
import { cn } from "../utils/cn";

type Props = NativeStackScreenProps<RootStackParamList, "Boot">;
const BOOT_LOGO = require("../../assets/images/splash-symbol.png");

export function BootScreen({ navigation }: Props) {
  const [bootAssets] = useAssets([BOOT_LOGO]);
  const settingsHydrated = useSettingsStore((state) => state.hasHydrated);
  const receiptsHydrated = useReceiptsStore((state) => state.hasHydrated);
  const subscriptionHydrated = useSubscriptionStore((state) => state.hasHydrated);
  const categoriesHydrated = useCategoryStore((state) => state.hasHydrated);
  const appLaunched = useSettingsStore((state) => state.appLaunched);
  const themeMode = useSettingsStore((state) => state.themeMode);
  const isDark = themeMode === "dark";
  const bootLogoUri = bootAssets?.[0]?.localUri ?? bootAssets?.[0]?.uri;

  useEffect(() => {
    if (!settingsHydrated || !receiptsHydrated || !subscriptionHydrated || !categoriesHydrated) {
      return;
    }

    const timer = setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: appLaunched ? "Home" : "Onboarding" }]
      });
    }, 900);

    return () => clearTimeout(timer);
  }, [
    appLaunched,
    categoriesHydrated,
    navigation,
    receiptsHydrated,
    settingsHydrated,
    subscriptionHydrated
  ]);

  return (
    <SafeAreaView
      className={cn(
        "flex-1 items-center justify-center",
        isDark ? "bg-slate-950" : "bg-slate-50"
      )}
    >
      <View className="items-center">
        <View
          className={cn(
            "mb-6 h-28 w-28 items-center justify-center rounded-[32px] shadow-soft",
            isDark ? "bg-brand-600" : "bg-brand-600"
          )}
        >
          {bootLogoUri ? (
            <Image
              source={{ uri: bootLogoUri }}
              resizeMode="contain"
              style={{ width: 86, height: 86 }}
            />
          ) : (
            <Text className="text-5xl font-black tracking-tight text-white">PB</Text>
          )}
        </View>
        <Text className={cn("text-3xl font-bold", isDark ? "text-white" : "text-slate-950")}>
          {APP_NAME}
        </Text>
        <Text className={cn("mt-2 text-sm", isDark ? "text-slate-400" : "text-slate-500")}>
          Paperless receipts, warranties, and documents.
        </Text>
        <View className="mt-8">
          <ActivityIndicator color="#1a6ff5" />
        </View>
      </View>
    </SafeAreaView>
  );
}
