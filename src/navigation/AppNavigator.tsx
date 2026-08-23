import { NavigationContainer, DarkTheme, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useSettingsStore } from "../stores/useSettingsStore";
import { BootScreen } from "../screens/BootScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { ReceiptFormScreen } from "../screens/ReceiptFormScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { CategoryManagerScreen } from "../screens/CategoryManagerScreen";
import { SubscriptionScreen } from "../screens/SubscriptionScreen";
import { LegalMarkdownScreen } from "../screens/legal/LegalMarkdownScreen";
import { ReceiptType } from "../types/receipt";

export type RootStackParamList = {
  Boot: undefined;
  Onboarding: undefined;
  Login: undefined;
  Home: undefined;
  ReceiptForm:
    | {
        mode: "create";
        receiptType: ReceiptType;
      }
    | {
        mode: "edit";
        receiptId: string;
      };
  Settings: undefined;
  CategoryManager: {
    receiptType: ReceiptType;
  };
  Subscription: {
    returnTo?: "Home" | "Settings";
  } | undefined;
  Legal: {
    kind: "privacy" | "terms";
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const themeMode = useSettingsStore((state) => state.themeMode);

  return (
    <NavigationContainer
      theme={
        themeMode === "dark"
          ? {
              ...DarkTheme,
              colors: {
                ...DarkTheme.colors,
                background: "#020617",
                card: "#020617",
                border: "#1e293b",
                text: "#ffffff",
                primary: "#1a6ff5"
              }
            }
          : {
              ...DefaultTheme,
              colors: {
                ...DefaultTheme.colors,
                background: "#f8fafc",
                card: "#f8fafc",
                border: "#e2e8f0",
                text: "#0f172a",
                primary: "#1a6ff5"
              }
            }
      }
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Boot" component={BootScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="ReceiptForm" component={ReceiptFormScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="CategoryManager" component={CategoryManagerScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="Legal" component={LegalMarkdownScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
