import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RootStackParamList } from "../navigation/AppNavigator";
import { PrimaryButton } from "../components/PrimaryButton";
import { useSettingsStore } from "../stores/useSettingsStore";
import { cn } from "../utils/cn";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const isDark = themeMode === "dark";

  return (
    <SafeAreaView className={cn("flex-1 px-6", isDark ? "bg-slate-950" : "bg-slate-50")}>
      <View className="flex-1 justify-center">
        <Text className={cn("text-4xl font-bold", isDark ? "text-white" : "text-slate-950")}>
          Paper Bank
        </Text>
        <Text className={cn("mt-3 text-base leading-7", isDark ? "text-slate-400" : "text-slate-500")}>
          The original Flutter app routes through a login screen, but account auth is
          not active yet. You can continue straight into the local-first app.
        </Text>

        <View className="mt-8 gap-3">
          <PrimaryButton label="Continue as guest" onPress={() => navigation.replace("Home")} />
          <PrimaryButton
            label="Open home directly"
            variant="ghost"
            onPress={() => navigation.replace("Home")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
