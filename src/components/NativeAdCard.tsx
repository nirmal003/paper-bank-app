import type { ComponentType } from "react";
import { useEffect, useRef, useState } from "react";
import { Image, Text, UIManager, View } from "react-native";
import type { NativeAd as NativeAdInstance } from "react-native-google-mobile-ads";

import {
  isAdsEnabled,
  isAdsRuntimeSupported,
  isExpoGo,
  nativeAdUnitId,
  shouldUseTestAds
} from "../constants/ads";
import { cn } from "../utils/cn";

type NativeAdsModule = {
  NativeAd: {
    createForAdRequest: (
      adUnitId: string,
      requestOptions?: Record<string, unknown>
    ) => Promise<NativeAdInstance>;
  };
  NativeAdView: ComponentType<Record<string, unknown>>;
  NativeMediaView: ComponentType<Record<string, unknown>>;
  NativeAsset: ComponentType<Record<string, unknown>>;
  NativeAssetType: {
    ADVERTISER: string;
    BODY: string;
    CALL_TO_ACTION: string;
    HEADLINE: string;
    ICON: string;
    PRICE: string;
    STAR_RATING: string;
    STORE: string;
  };
  NativeMediaAspectRatio: {
    LANDSCAPE: number;
  };
  NativeAdChoicesPlacement: {
    TOP_RIGHT: number;
  };
};

function getNativeAdsModule() {
  if (!isAdsRuntimeSupported) {
    return null;
  }

  const hasNativeViews =
    typeof UIManager.getViewManagerConfig === "function" &&
    UIManager.getViewManagerConfig("RNGoogleMobileAdsNativeView") &&
    UIManager.getViewManagerConfig("RNGoogleMobileAdsMediaView");

  if (!hasNativeViews) {
    return null;
  }

  try {
    return require("react-native-google-mobile-ads") as NativeAdsModule;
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
        "rounded-[30px] border px-4 py-4",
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

export function NativeAdCard({ isDark }: { isDark: boolean }) {
  const adsModule = getNativeAdsModule();
  const activeAdRef = useRef<NativeAdInstance | null>(null);
  const [nativeAd, setNativeAd] = useState<NativeAdInstance | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdsEnabled || isExpoGo || !adsModule || !nativeAdUnitId) {
      return undefined;
    }

    let isMounted = true;

    activeAdRef.current?.destroy();
    activeAdRef.current = null;
    setNativeAd(null);
    setLoadError(null);
    setIsLoading(true);

    void adsModule.NativeAd.createForAdRequest(nativeAdUnitId, {
      aspectRatio: adsModule.NativeMediaAspectRatio.LANDSCAPE,
      adChoicesPlacement: adsModule.NativeAdChoicesPlacement.TOP_RIGHT,
      startVideoMuted: true
    })
      .then((loadedAd) => {
        if (!isMounted) {
          loadedAd.destroy();
          return;
        }

        activeAdRef.current = loadedAd;
        setNativeAd(loadedAd);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!isMounted) {
          return;
        }

        setLoadError(
          error instanceof Error ? error.message : "Unable to load the native ad."
        );

        if (__DEV__) {
          console.warn("Native ad failed to load.", error);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
      activeAdRef.current?.destroy();
      activeAdRef.current = null;
    };
  }, [adsModule]);

  if (!isAdsEnabled) {
    return null;
  }

  if (isExpoGo) {
    return (
      <AdsFallbackCard
        badge="Expo Go"
        title="Ads need a development or production build"
        description="Expo Go does not include the native AdMob SDK. Install a development build or release build on the device to render native ads."
        isDark={isDark}
      />
    );
  }

  if (!adsModule) {
    return (
      <AdsFallbackCard
        badge="Native build"
        title="Rebuild after enabling AdMob"
        description="The Google Mobile Ads native views are not available in this installed app yet. Run a fresh Android or iOS build after changing the Expo plugin config."
        isDark={isDark}
      />
    );
  }

  if (!nativeAdUnitId) {
    return __DEV__ ? (
      <AdsFallbackCard
        badge="Config"
        title="AdMob native ad ID is missing"
        description="Add your production native ad unit ID in the Expo env config. Development builds can keep using Google test ads."
        isDark={isDark}
      />
    ) : null;
  }

  if (loadError && !__DEV__) {
    return null;
  }

  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView } = adsModule;

  return (
    <View
      className={cn(
        "rounded-[30px] border px-4 py-4",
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
          "overflow-hidden rounded-[26px] border",
          isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-slate-50"
        )}
      >
        {isLoading && !nativeAd ? (
          <View className="items-center px-4 py-5">
            <Text className={cn("text-sm font-medium", isDark ? "text-slate-200" : "text-slate-700")}>
              Loading {shouldUseTestAds ? "test" : "live"} native ad
            </Text>
            <Text className={cn("mt-1 text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
              This space becomes active once AdMob returns inventory.
            </Text>
          </View>
        ) : null}

        {loadError && __DEV__ ? (
          <View className="items-center px-4 py-5">
            <Text className={cn("text-sm font-medium text-rose-500", isDark ? "text-rose-400" : "text-rose-500")}>
              Native ad failed to load
            </Text>
            <Text className={cn("mt-1 text-center text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
              {loadError}
            </Text>
          </View>
        ) : null}

        {nativeAd ? (
          <NativeAdView nativeAd={nativeAd} style={{ padding: 16 }}>
            <View className="gap-4">
              <View className="flex-row items-start gap-3 pr-12">
                {nativeAd.icon ? (
                  <NativeAsset assetType={NativeAssetType.ICON}>
                    <Image
                      source={{ uri: nativeAd.icon.url }}
                      style={{ width: 56, height: 56, borderRadius: 16 }}
                      resizeMode="cover"
                    />
                  </NativeAsset>
                ) : (
                  <View
                    className={cn(
                      "h-14 w-14 items-center justify-center rounded-2xl",
                      isDark ? "bg-slate-900" : "bg-white"
                    )}
                  >
                    <Text className={cn("text-xs font-semibold uppercase", isDark ? "text-slate-400" : "text-slate-500")}>
                      Ad
                    </Text>
                  </View>
                )}

                <View className="flex-1">
                  <NativeAsset assetType={NativeAssetType.HEADLINE}>
                    <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
                      {nativeAd.headline}
                    </Text>
                  </NativeAsset>

                  {nativeAd.advertiser ? (
                    <NativeAsset assetType={NativeAssetType.ADVERTISER}>
                      <Text
                        className={cn(
                          "mt-2 text-xs font-semibold uppercase tracking-[1px]",
                          isDark ? "text-slate-400" : "text-slate-500"
                        )}
                      >
                        {nativeAd.advertiser}
                      </Text>
                    </NativeAsset>
                  ) : null}
                </View>
              </View>

              {nativeAd.body ? (
                <NativeAsset assetType={NativeAssetType.BODY}>
                  <Text className={cn("text-sm leading-6", isDark ? "text-slate-300" : "text-slate-600")}>
                    {nativeAd.body}
                  </Text>
                </NativeAsset>
              ) : null}

              {nativeAd.mediaContent ? (
                <NativeMediaView
                  resizeMode="cover"
                  style={{
                    width: "100%",
                    aspectRatio: 16 / 9,
                    borderRadius: 22,
                    backgroundColor: isDark ? "#020617" : "#e2e8f0"
                  }}
                />
              ) : null}

              <View className="flex-row flex-wrap gap-2">
                {nativeAd.store ? (
                  <NativeAsset assetType={NativeAssetType.STORE}>
                    <Text
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-semibold",
                        isDark ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {nativeAd.store}
                    </Text>
                  </NativeAsset>
                ) : null}

                {nativeAd.price ? (
                  <NativeAsset assetType={NativeAssetType.PRICE}>
                    <Text
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-semibold",
                        isDark ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {nativeAd.price}
                    </Text>
                  </NativeAsset>
                ) : null}

                {typeof nativeAd.starRating === "number" ? (
                  <NativeAsset assetType={NativeAssetType.STAR_RATING}>
                    <Text
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-semibold",
                        isDark ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {nativeAd.starRating.toFixed(1)} rating
                    </Text>
                  </NativeAsset>
                ) : null}
              </View>

              {nativeAd.callToAction ? (
                <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
                  <Text className="rounded-2xl bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white">
                    {nativeAd.callToAction}
                  </Text>
                </NativeAsset>
              ) : null}
            </View>
          </NativeAdView>
        ) : null}
      </View>
    </View>
  );
}
