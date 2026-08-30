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
const adsEnabled = parseBoolean(
  process.env.EXPO_PUBLIC_ADS_ENABLED,
  process.env.NODE_ENV !== "production"
);
const adsUseTestIds = parseBoolean(
  process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS,
  process.env.NODE_ENV !== "production"
);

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

if (adsEnabled && (!process.env.ADMOB_ANDROID_APP_ID || !process.env.ADMOB_IOS_APP_ID)) {
  console.warn(
    "AdMob App IDs are not fully configured. Using Google sample App IDs until ADMOB_ANDROID_APP_ID and ADMOB_IOS_APP_ID are provided."
  );
}

module.exports = {
  ...expo,
  plugins: withAdMobPlugin(expo.plugins),
  extra: {
    ...(expo.extra ?? {}),
    ads: {
      enabled: adsEnabled,
      useTestIds: adsUseTestIds,
      androidNativeId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_NATIVE_ID ?? "",
      iosNativeId: process.env.EXPO_PUBLIC_ADMOB_IOS_NATIVE_ID ?? ""
    }
  }
};
