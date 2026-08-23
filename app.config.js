const { expo } = require("./app.json");

const SAMPLE_ADMOB_APP_IDS = {
  android: "ca-app-pub-3940256099942544~3347511713",
  ios: "ca-app-pub-3940256099942544~1458002511"
};

const androidAppId = process.env.ADMOB_ANDROID_APP_ID || SAMPLE_ADMOB_APP_IDS.android;
const iosAppId = process.env.ADMOB_IOS_APP_ID || SAMPLE_ADMOB_APP_IDS.ios;
const adsUseTestIds =
  process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS ?? (process.env.NODE_ENV === "production" ? "false" : "true");

function withAdMobPlugin(plugins) {
  const nextPlugins = (plugins ?? []).map((plugin) => {
    const pluginName = Array.isArray(plugin) ? plugin[0] : plugin;

    if (pluginName !== "react-native-google-mobile-ads") {
      return plugin;
    }

    return [
      "react-native-google-mobile-ads",
      {
        androidAppId,
        iosAppId,
        optimizeInitialization: true,
        optimizeAdLoading: true,
        userTrackingUsageDescription:
          "This identifier is used to deliver more relevant ads and measure campaign performance."
      }
    ];
  });

  if (nextPlugins.some((plugin) => (Array.isArray(plugin) ? plugin[0] : plugin) === "react-native-google-mobile-ads")) {
    return nextPlugins;
  }

  nextPlugins.push([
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

  return nextPlugins;
}

if (!process.env.ADMOB_ANDROID_APP_ID || !process.env.ADMOB_IOS_APP_ID) {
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
      useTestIds: adsUseTestIds,
      androidBannerId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID ?? "",
      iosBannerId: process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_ID ?? ""
    }
  }
};
