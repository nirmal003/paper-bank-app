import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

type AdsExtraConfig = {
  useTestIds?: boolean | string;
  androidBannerId?: string;
  iosBannerId?: string;
};

const TEST_BANNER_IDS = {
  android: "ca-app-pub-3940256099942544/9214589741",
  ios: "ca-app-pub-3940256099942544/2435281174"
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
export const isAdsRuntimeSupported =
  !isExpoGo && (Platform.OS === "android" || Platform.OS === "ios");
export const shouldUseTestAds = parseBoolean(adsExtraConfig.useTestIds, __DEV__);
export const bannerAdUnitId =
  Platform.select({
    android: shouldUseTestAds
      ? TEST_BANNER_IDS.android
      : adsExtraConfig.androidBannerId?.trim(),
    ios: shouldUseTestAds ? TEST_BANNER_IDS.ios : adsExtraConfig.iosBannerId?.trim(),
    default: undefined
  }) ?? "";
