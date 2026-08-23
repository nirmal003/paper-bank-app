import { LinearGradient } from "expo-linear-gradient";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";

import { RootStackParamList } from "../navigation/AppNavigator";
import { PrimaryButton } from "../components/PrimaryButton";
import { useSettingsStore } from "../stores/useSettingsStore";

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

type IntroPage = {
  kind: "intro";
  colors: [string, string];
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  bullets: string[];
};

type UpgradePage = {
  kind: "upgrade";
  colors: [string, string];
};

type OnboardingPage = IntroPage | UpgradePage;

const PAGES: IntroPage[] = [
  {
    kind: "intro",
    colors: ["#0a2e6e", "#1a56db"],
    icon: "document-text-outline",
    title: "Every receipt,\none safe place",
    description:
      "Bills, warranties and documents captured, organized and searchable in seconds.",
    bullets: [
      "Warranty and bill tracking",
      "Instant search across all files",
      "Private and local-first storage"
    ]
  },
  {
    kind: "intro",
    colors: ["#064e3b", "#059669"],
    icon: "notifications-outline",
    title: "Reminders that\nsave you money",
    description:
      "Know before warranties expire and stay ahead of bill due dates.",
    bullets: [
      "Bill due-date alerts",
      "Warranty expiry warnings",
      "Document validity tracking"
    ]
  }
] as const;

const ONBOARDING_PAGES: OnboardingPage[] = [
  ...PAGES,
  {
    kind: "upgrade",
    colors: ["#020617", "#0f172a"]
  }
];

export function OnboardingScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const markAppLaunched = useSettingsStore((state) => state.markAppLaunched);
  const pagerRef = useRef<FlatList<OnboardingPage>>(null);
  const previousWidth = useRef(width);

  const completeOnboarding = () => {
    markAppLaunched();
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  };

  const goToPage = (nextPage: number, animated = true) => {
    const clampedPage = Math.max(0, Math.min(nextPage, ONBOARDING_PAGES.length - 1));

    setPage(clampedPage);
    pagerRef.current?.scrollToOffset({
      offset: clampedPage * width,
      animated
    });
  };

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextPage = Math.round(event.nativeEvent.contentOffset.x / width);

    if (nextPage !== page) {
      setPage(nextPage);
    }
  };

  useEffect(() => {
    if (previousWidth.current === width) {
      return;
    }

    previousWidth.current = width;
    pagerRef.current?.scrollToOffset({
      offset: page * width,
      animated: false
    });
  }, [page, width]);

  const renderUpgradePage = () => {
    return (
      <LinearGradient colors={["#020617", "#0f172a"]} className="flex-1">
        <SafeAreaView className="flex-1">
          <View className="flex-1 px-6 pb-8 pt-8">
            <View className="items-end">
              <Pressable onPress={completeOnboarding}>
                <Text className="text-sm font-semibold text-white/70">Skip</Text>
              </Pressable>
            </View>

            <View className="mt-6 items-center">
              <View className="mb-5 h-20 w-20 items-center justify-center rounded-[24px] bg-amber-400">
                <Ionicons name="star" size={34} color="#ffffff" />
              </View>
              <Text className="text-3xl font-bold text-white">Paper Bank Pro</Text>
              <Text className="mt-3 text-center text-sm leading-6 text-slate-300">
                Unlock unlimited receipts, smart reminders, and backup-ready storage.
              </Text>
            </View>

            <View className="mt-8 gap-3">
              {[
                "Unlimited receipts and documents",
                "Smart bill and warranty reminders",
                "Import and export tools",
                "Future-ready cloud backup hooks"
              ].map((feature) => (
                <View key={feature} className="flex-row items-center gap-3 rounded-2xl bg-white/5 p-4">
                  <Ionicons name="checkmark-circle" size={18} color="#34d399" />
                  <Text className="flex-1 text-sm font-medium text-white">{feature}</Text>
                </View>
              ))}
            </View>

            <View className="mt-auto gap-5">
              <View className="flex-row items-center justify-center gap-2">
                {ONBOARDING_PAGES.map((_, index) => (
                  <Pressable
                    key={index}
                    onPress={() => goToPage(index)}
                    className={index === page ? "h-2.5 w-8 rounded-full bg-white" : "h-2.5 w-2.5 rounded-full bg-white/40"}
                  />
                ))}
              </View>

              <View className="gap-3">
                <PrimaryButton
                  label="Open subscription screen"
                  onPress={() => {
                    markAppLaunched();
                    navigation.replace("Subscription", { returnTo: "Home" });
                  }}
                />
                <PrimaryButton
                  label="Continue with limited access"
                  variant="ghost"
                  onPress={completeOnboarding}
                />
              </View>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  };

  const renderIntroPage = (item: IntroPage) => {
    return (
      <LinearGradient colors={item.colors} className="flex-1">
        <SafeAreaView className="flex-1">
          <View className="flex-1 px-6 pb-8 pt-4">
            <View className="items-end">
              <Pressable onPress={completeOnboarding}>
                <Text className="text-sm font-semibold text-white/70">Skip</Text>
              </Pressable>
            </View>

            <View className="flex-1 items-center justify-center">
              <View className="mb-8 h-28 w-28 items-center justify-center rounded-[32px] border border-white/20 bg-white/10">
                <Ionicons
                  name={item.icon}
                  size={52}
                  color="#ffffff"
                />
              </View>
              <Text className="text-center text-4xl font-black leading-tight text-white">
                {item.title}
              </Text>
              <Text className="mt-4 text-center text-base leading-7 text-white/80">
                {item.description}
              </Text>

              <View className="mt-8 w-full gap-3">
                {item.bullets.map((bullet) => (
                  <View key={bullet} className="flex-row items-center gap-3 rounded-2xl bg-white/10 px-4 py-3">
                    <Ionicons name="checkmark-circle" size={18} color="#bfdbfe" />
                    <Text className="flex-1 text-sm font-medium text-white">{bullet}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className="gap-5">
              <View className="flex-row items-center justify-center gap-2">
                {ONBOARDING_PAGES.map((_, index) => (
                  <Pressable
                    key={index}
                    onPress={() => goToPage(index)}
                    className={index === page ? "h-2.5 w-8 rounded-full bg-white" : "h-2.5 w-2.5 rounded-full bg-white/40"}
                  />
                ))}
              </View>
              <PrimaryButton
                label="Continue"
                onPress={() => goToPage(page + 1)}
              />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  };

  return (
    <View className="flex-1 bg-slate-950">
      <FlatList
        ref={pagerRef}
        data={ONBOARDING_PAGES}
        horizontal
        pagingEnabled
        bounces={false}
        decelerationRate="fast"
        keyExtractor={(_, index) => `onboarding-page-${index}`}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index
        })}
        renderItem={({ item }) => (
          <View style={{ width, height }}>
            {item.kind === "upgrade" ? renderUpgradePage() : renderIntroPage(item)}
          </View>
        )}
      />
    </View>
  );
}
