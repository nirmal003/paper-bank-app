import { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { cn } from "../utils/cn";

interface PrimaryButtonProps {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
}

export function PrimaryButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  fullWidth = true,
  icon
}: PrimaryButtonProps) {
  const classes =
    variant === "primary"
      ? "bg-brand-600 border-brand-600"
      : variant === "secondary"
        ? "bg-white/10 border-white/20"
        : variant === "danger"
          ? "bg-rose-600 border-rose-600"
          : "bg-transparent border-transparent";

  const textClass =
    variant === "ghost" ? "text-brand-500" : "text-white";

  return (
    <Pressable
      className={cn(
        "rounded-2xl border px-4 py-4 active:opacity-90",
        fullWidth && "w-full",
        classes,
        disabled && "opacity-50"
      )}
      disabled={disabled || loading}
      onPress={onPress}
    >
      <View className="flex-row items-center justify-center gap-2">
        {loading ? <ActivityIndicator color="#ffffff" /> : icon}
        <Text className={cn("text-center text-base font-semibold", textClass)}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
