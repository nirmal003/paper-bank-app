import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMemo, useState } from "react";

import { RootStackParamList } from "../navigation/AppNavigator";
import { APP_PRO_NAME } from "../constants/appConfig";
import { PrimaryButton } from "../components/PrimaryButton";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { cn } from "../utils/cn";
import { getPremiumHighlights } from "../utils/premium";

type Props = NativeStackScreenProps<RootStackParamList, "Subscription">;

const PLAN_OPTIONS = [
  {
    key: "monthly" as const,
    title: "Monthly",
    price: "$4.99",
    badge: "7-day trial"
  },
  {
    key: "annual" as const,
    title: "Annual",
    price: "$29.99",
    badge: "Best value"
  },
  {
    key: "lifetime" as const,
    title: "Lifetime",
    price: "$79.99",
    badge: "One-time"
  }
];

export function SubscriptionScreen({ navigation, route }: Props) {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const activatePlan = useSubscriptionStore((state) => state.activatePlan);
  const disablePro = useSubscriptionStore((state) => state.disablePro);
  const isDark = themeMode === "dark";
  const [selectedPlan, setSelectedPlan] = useState<(typeof PLAN_OPTIONS)[number]["key"]>("annual");

  const selectedPlanMeta = useMemo(
    () => PLAN_OPTIONS.find((item) => item.key === selectedPlan) ?? PLAN_OPTIONS[1],
    [selectedPlan]
  );

  const finish = (unlock = false) => {
    if (unlock) activatePlan(selectedPlan);
    const target = route.params?.returnTo ?? "Home";
    navigation.reset({ index: 0, routes: [{ name: target }] });
  };

  return (
    <SafeAreaView className={cn("flex-1", isDark ? "bg-slate-950" : "bg-slate-50")}>
      <LinearGradient
        colors={isDark ? ["#0f172a", "#0b3b85"] : ["#003566", "#0060af"]}
        className="px-6 pb-6 pt-4"
      >
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => finish(false)}>
            <Ionicons name="close" size={22} color="#ffffff" />
          </Pressable>
          <View className="rounded-full bg-white/10 px-3 py-1">
            <Text className="text-xs font-semibold text-white">4.8 • 2K+ ratings</Text>
          </View>
        </View>

        <View className="mt-8 items-center">
          <View className="mb-4 h-16 w-16 items-center justify-center rounded-[20px] bg-amber-400">
            <Ionicons name="star" size={28} color="#ffffff" />
          </View>
          <Text className="text-3xl font-black text-white">{APP_PRO_NAME}</Text>
          <Text className="mt-3 text-center text-sm leading-6 text-white/80">
            Unlock all limits now. Billing integration is the next native step, so this
            screen currently enables the Pro feature set locally for migration testing.
          </Text>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-6 pt-5" showsVerticalScrollIndicator={false}>
        <View className="gap-3">
          {PLAN_OPTIONS.map((plan) => {
            const selected = plan.key === selectedPlan;
            return (
              <Pressable
                key={plan.key}
                className={cn(
                  "rounded-3xl border p-5",
                  selected
                    ? "border-brand-500 bg-brand-500/10"
                    : isDark
                      ? "border-slate-800 bg-slate-900"
                      : "border-slate-200 bg-white"
                )}
                onPress={() => setSelectedPlan(plan.key)}
              >
                <View className="flex-row items-start justify-between gap-3">
                  <View>
                    <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
                      {plan.title}
                    </Text>
                    <Text className={cn("mt-1 text-sm", isDark ? "text-slate-400" : "text-slate-500")}>
                      {plan.price}
                    </Text>
                  </View>
                  <View className="rounded-full bg-brand-500/15 px-3 py-1">
                    <Text className="text-xs font-semibold text-brand-500">{plan.badge}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View
          className={cn(
            "mt-6 rounded-3xl border p-5",
            isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
          )}
        >
          <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
            Included in Pro
          </Text>
          <View className="mt-4 gap-3">
            {getPremiumHighlights().map((item) => (
              <View key={item} className="flex-row items-center gap-3">
                <Ionicons name="checkmark-circle" size={18} color="#34d399" />
                <Text className={cn("flex-1 text-sm", isDark ? "text-slate-300" : "text-slate-600")}>
                  {item}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View className={cn("border-t px-6 pb-8 pt-4", isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white")}>
        <PrimaryButton
          label={`Enable ${selectedPlanMeta.title} Pro Access`}
          onPress={() => finish(true)}
        />
        <View className="mt-3 flex-row gap-3">
          <PrimaryButton
            label="Continue free"
            variant="ghost"
            onPress={() => finish(false)}
            fullWidth={false}
          />
          <PrimaryButton
            label="Reset Pro"
            variant="secondary"
            onPress={disablePro}
            fullWidth={false}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
