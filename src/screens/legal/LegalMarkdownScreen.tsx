import Markdown from "react-native-markdown-display";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";

import { RootStackParamList } from "../../navigation/AppNavigator";
import { useSettingsStore } from "../../stores/useSettingsStore";
import { readBundledMarkdown } from "../../utils/legal";
import { cn } from "../../utils/cn";

type Props = NativeStackScreenProps<RootStackParamList, "Legal">;

const ASSETS = {
  privacy: require("../../../assets/policies/privacy_policy_en.md"),
  terms: require("../../../assets/policies/terms_of_service_en.md")
};

export function LegalMarkdownScreen({ route }: Props) {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const isDark = themeMode === "dark";
  const [content, setContent] = useState<string>("");

  useEffect(() => {
    readBundledMarkdown(ASSETS[route.params.kind])
      .then(setContent)
      .catch(() => {
        setContent("Unable to load the bundled policy content.");
      });
  }, [route.params.kind]);

  return (
    <SafeAreaView className={cn("flex-1", isDark ? "bg-slate-950" : "bg-slate-50")}>
      <ScrollView className="flex-1 px-6 py-5">
        <Text className={cn("mb-5 text-3xl font-bold", isDark ? "text-white" : "text-slate-950")}>
          {route.params.kind === "privacy" ? "Privacy Policy" : "Terms of Service"}
        </Text>

        {!content ? (
          <View className="py-10">
            <ActivityIndicator color="#1a6ff5" />
          </View>
        ) : (
          <Markdown
            style={{
              body: {
                color: isDark ? "#cbd5e1" : "#334155",
                fontSize: 15,
                lineHeight: 24
              },
              heading1: {
                color: isDark ? "#ffffff" : "#0f172a",
                fontSize: 28,
                fontWeight: "700",
                marginBottom: 18
              },
              heading2: {
                color: isDark ? "#ffffff" : "#0f172a",
                fontSize: 22,
                fontWeight: "700",
                marginTop: 18,
                marginBottom: 12
              },
              paragraph: {
                marginBottom: 12
              },
              list_item: {
                color: isDark ? "#cbd5e1" : "#334155"
              }
            }}
          >
            {content}
          </Markdown>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
