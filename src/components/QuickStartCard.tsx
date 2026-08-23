import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { cn } from "../utils/cn";

interface QuickStartCardProps {
  isDark: boolean;
  onAddBill: () => void;
  onAddWarranty: () => void;
  onDismiss: () => void;
}

function QuickStartAction({
  icon,
  title,
  description,
  accentClass,
  accentText,
  isDark,
  onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  accentClass: string;
  accentText: string;
  isDark: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      className={cn(
        "rounded-2xl border p-4",
        isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-slate-50"
      )}
      onPress={onPress}
    >
      <View className="flex-row items-center gap-3">
        <View className={cn("h-10 w-10 items-center justify-center rounded-2xl", accentClass)}>
          <Ionicons name={icon} size={18} color={accentText} />
        </View>
        <View className="flex-1">
          <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-950")}>
            {title}
          </Text>
          <Text className={cn("mt-1 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
            {description}
          </Text>
        </View>
        <Ionicons
          name="arrow-forward"
          size={16}
          color={isDark ? "#94a3b8" : "#64748b"}
        />
      </View>
    </Pressable>
  );
}

export function QuickStartCard({
  isDark,
  onAddBill,
  onAddWarranty,
  onDismiss
}: QuickStartCardProps) {
  return (
    <View
      className={cn(
        "mx-4 rounded-3xl border p-5",
        isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
      )}
    >
      <View className="mb-5 flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
            Quick Start
          </Text>
          <Text className={cn("mt-1 text-sm", isDark ? "text-slate-400" : "text-slate-500")}>
            Add your first bill or warranty to start building your paper-free archive.
          </Text>
        </View>
        <Pressable onPress={onDismiss}>
          <Ionicons
            name="close"
            size={18}
            color={isDark ? "#94a3b8" : "#64748b"}
          />
        </Pressable>
      </View>

      <View className="gap-3">
        <QuickStartAction
          icon="receipt-outline"
          title="Add a Bill"
          description="Track due dates and keep bill files in one place."
          accentClass="bg-brand-500/15"
          accentText="#1a6ff5"
          isDark={isDark}
          onPress={onAddBill}
        />
        <QuickStartAction
          icon="shield-checkmark-outline"
          title="Add a Warranty"
          description="Store receipts and set up expiry reminders."
          accentClass="bg-amber-500/15"
          accentText="#f59e0b"
          isDark={isDark}
          onPress={onAddWarranty}
        />
      </View>
    </View>
  );
}
