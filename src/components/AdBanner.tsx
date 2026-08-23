import type { ComponentType } from "react";
import { useState } from "react";
import { Text, View } from "react-native";

import { bannerAdUnitId, isAdsRuntimeSupported, isExpoGo, shouldUseTestAds } from "../constants/ads";
import { cn } from "../utils/cn";

type BannerModule = {
  BannerAd: ComponentType<{
    unitId: string;
    size: string;
    onAdLoaded?: (dimensions: { width: number; height: number }) => void;
    onAdFailedToLoad?: (error: Error) => void;
  }>;
  BannerAdSize: {
    ANCHORED_ADAPTIVE_BANNER: string;
  };
};

function getBannerModule() {
  if (!isAdsRuntimeSupported) {
    return null;
  }

  try {
    return require("react-native-google-mobile-ads") as BannerModule;
  } catch (error) {
    if (__DEV__) {
      console.warn("Google Mobile Ads native module is unavailable in this build.", error);
    }
    return null;
  }
}

function AdsFallbackCard({
  badge,
  title,
  description,
  isDark
}: {
  badge: string;
  title: string;
  description: string;
  isDark: boolean;
}) {
  return (
    <View
      className={cn(
        "rounded-[28px] border px-4 py-4",
        isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
      )}
    >
      <View className="flex-row items-center justify-between">
        <View
          className={cn(
            "rounded-full px-3 py-1",
            isDark ? "bg-white/10" : "bg-slate-100"
          )}
        >
          <Text className={cn("text-[11px] font-semibold uppercase", isDark ? "text-slate-200" : "text-slate-600")}>
            {badge}
          </Text>
        </View>
        <Text className={cn("text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
          Free plan slot
        </Text>
      </View>

      <Text className={cn("mt-3 text-base font-semibold", isDark ? "text-white" : "text-slate-950")}>
        {title}
      </Text>
      <Text className={cn("mt-2 text-sm leading-6", isDark ? "text-slate-400" : "text-slate-500")}>
        {description}
      </Text>
    </View>
  );
}

export function AdBanner({ isDark }: { isDark: boolean }) {
  const adsModule = getBannerModule();
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  if (isExpoGo) {
    return (
      <AdsFallbackCard
        badge="Expo Go"
        title="Ads need a development or production build"
        description="Expo Go does not include the native AdMob SDK. Install a development build or release build on the device to render banners."
        isDark={isDark}
      />
    );
  }

  if (!adsModule) {
    return (
      <AdsFallbackCard
        badge="Native build"
        title="Rebuild after enabling AdMob"
        description="The Google Mobile Ads native module is not available in this installed app yet. Run a fresh Android or iOS build after changing the Expo plugin config."
        isDark={isDark}
      />
    );
  }

  if (!bannerAdUnitId) {
    return __DEV__ ? (
      <AdsFallbackCard
        badge="Config"
        title="AdMob banner ID is missing"
        description="Add your production banner unit ID in the Expo env config. Development builds can keep using Google test ads."
        isDark={isDark}
      />
    ) : null;
  }

  if (loadError && !__DEV__) {
    return null;
  }

  const { BannerAd, BannerAdSize } = adsModule;

  return (
    <View
      className={cn(
        "rounded-[28px] border px-4 py-4",
        isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
      )}
    >
      <View className="mb-3 flex-row items-center justify-between">
        <View
          className={cn(
            "rounded-full px-3 py-1",
            shouldUseTestAds ? "bg-amber-500/15" : "bg-brand-500/10"
          )}
        >
          <Text
            className={cn(
              "text-[11px] font-semibold uppercase",
              shouldUseTestAds ? "text-amber-500" : "text-brand-600"
            )}
          >
            {shouldUseTestAds ? "Test ad" : "Sponsored"}
          </Text>
        </View>
        <Text className={cn("text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
          Free plan slot
        </Text>
      </View>

      <View
        className={cn(
          "overflow-hidden rounded-2xl border",
          isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-slate-50"
        )}
        style={{ minHeight: isLoaded ? undefined : 72 }}
      >
        {!isLoaded && !loadError ? (
          <View className="items-center px-4 py-5">
            <Text className={cn("text-sm font-medium", isDark ? "text-slate-200" : "text-slate-700")}>
              Loading {shouldUseTestAds ? "test" : "live"} banner
            </Text>
            <Text className={cn("mt-1 text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
              This space becomes active once AdMob returns inventory.
            </Text>
          </View>
        ) : null}

        {loadError && __DEV__ ? (
          <View className="items-center px-4 py-5">
            <Text className={cn("text-sm font-medium text-rose-500", isDark ? "text-rose-400" : "text-rose-500")}>
              Banner failed to load
            </Text>
            <Text className={cn("mt-1 text-center text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
              {loadError}
            </Text>
          </View>
        ) : (
          <BannerAd
            unitId={bannerAdUnitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            onAdLoaded={() => {
              setLoadError(null);
              setIsLoaded(true);
            }}
            onAdFailedToLoad={(error) => {
              setIsLoaded(false);
              setLoadError(error.message);
              if (__DEV__) {
                console.warn("Banner ad failed to load.", error);
              }
            }}
          />
        )}
      </View>
    </View>
  );
}
