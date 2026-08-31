const { expo } = require("./app.json");

const SAMPLE_ADMOB_APP_IDS = {
  android: "ca-app-pub-3940256099942544~3347511713",
  ios: "ca-app-pub-3940256099942544~1458002511"
};

function parseBoolean(value, fallback) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }

  return fallback;
}

const androidAppId = process.env.ADMOB_ANDROID_APP_ID || SAMPLE_ADMOB_APP_IDS.android;
const iosAppId = process.env.ADMOB_IOS_APP_ID || SAMPLE_ADMOB_APP_IDS.ios;
const easProjectId = "7cbe75d1-6277-4ae3-92b7-ed1a1798e3ad";
const easOwner = "nirmal003s-team";
const easSlug = "paper-bank";
const adsEnabled = parseBoolean(
  process.env.EXPO_PUBLIC_ADS_ENABLED,
  process.env.NODE_ENV !== "production"
);
const adsUseTestIds = parseBoolean(
  process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS,
  process.env.NODE_ENV !== "production"
);
const shouldWarnAboutSampleAdmobIds =
  adsEnabled &&
  (!process.env.ADMOB_ANDROID_APP_ID || !process.env.ADMOB_IOS_APP_ID) &&
  (process.env.EAS_BUILD === "true" ||
    process.env.CI === "1" ||
    process.env.EXPO_PUBLIC_SHOW_ADMOB_WARNING === "true");

function withAdMobPlugin(plugins) {
  const filteredPlugins = (plugins ?? []).filter((plugin) => {
    const pluginName = Array.isArray(plugin) ? plugin[0] : plugin;
    return pluginName !== "react-native-google-mobile-ads";
  });

  if (!adsEnabled) {
    return filteredPlugins;
  }

  filteredPlugins.push([
    "react-native-google-mobile-ads",
    {
      androidAppId,
      iosAppId,
      optimizeInitialization: true,
      optimizeAdLoading: true,
      userTrackingUsageDescription:
        "This identifier is used to deliver more relevant ads and measure campaign performance."
    }
  ]);

  return filteredPlugins;
}

if (shouldWarnAboutSampleAdmobIds) {
  console.warn(
    "AdMob App IDs are not fully configured. Using Google sample App IDs until ADMOB_ANDROID_APP_ID and ADMOB_IOS_APP_ID are provided."
  );
}

module.exports = {
  ...expo,
  owner: expo.owner ?? easOwner,
  slug: easSlug,
  plugins: withAdMobPlugin(expo.plugins),
  extra: {
    ...(expo.extra ?? {}),
    eas: {
      ...((expo.extra ?? {}).eas ?? {}),
      projectId: easProjectId
    },
    ads: {
      enabled: adsEnabled,
      useTestIds: adsUseTestIds,
      androidNativeId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_NATIVE_ID ?? "",
      iosNativeId: process.env.EXPO_PUBLIC_ADMOB_IOS_NATIVE_ID ?? ""
    }
  }
};
