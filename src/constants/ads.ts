import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

type AdsExtraConfig = {
  enabled?: boolean | string;
  useTestIds?: boolean | string;
  androidNativeId?: string;
  iosNativeId?: string;
};

const TEST_NATIVE_IDS = {
  android: "ca-app-pub-3940256099942544/2247696110",
  ios: "ca-app-pub-3940256099942544/3986624511"
} as const;

export const SAMPLE_ADMOB_APP_IDS = {
  android: "ca-app-pub-3940256099942544~3347511713",
  ios: "ca-app-pub-3940256099942544~1458002511"
} as const;

function parseBoolean(value: boolean | string | undefined, fallback: boolean) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }

  return fallback;
}

function getAdsExtraConfig(): AdsExtraConfig {
  const extra = Constants.expoConfig?.extra;
  if (!extra || typeof extra !== "object") {
    return {};
  }

  return (extra as { ads?: AdsExtraConfig }).ads ?? {};
}

export const adsExtraConfig = getAdsExtraConfig();
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
export const isAdsEnabled = parseBoolean(adsExtraConfig.enabled, __DEV__);
export const isAdsRuntimeSupported =
  isAdsEnabled && !isExpoGo && (Platform.OS === "android" || Platform.OS === "ios");
export const shouldUseTestAds =
  isAdsEnabled && parseBoolean(adsExtraConfig.useTestIds, __DEV__);
export const nativeAdUnitId =
  !isAdsEnabled
    ? ""
    : Platform.select({
        android: shouldUseTestAds
          ? TEST_NATIVE_IDS.android
          : adsExtraConfig.androidNativeId?.trim(),
        ios: shouldUseTestAds ? TEST_NATIVE_IDS.ios : adsExtraConfig.iosNativeId?.trim(),
        default: undefined
      }) ?? "";
