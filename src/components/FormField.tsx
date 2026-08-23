import { Text, TextInput, TextInputProps, View } from "react-native";

import { cn } from "../utils/cn";

interface FormFieldProps extends TextInputProps {
  label: string;
  helperText?: string;
  error?: string;
  isDark: boolean;
}

export function FormField({
  label,
  helperText,
  error,
  isDark,
  ...inputProps
}: FormFieldProps) {
  return (
    <View className="gap-2">
      <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-900")}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor={isDark ? "#64748b" : "#94a3b8"}
        className={cn(
          "rounded-2xl border px-4 py-3 text-base",
          isDark
            ? "border-slate-800 bg-slate-900 text-white"
            : "border-slate-200 bg-white text-slate-950",
          error && "border-rose-500"
        )}
        {...inputProps}
      />
      {error ? (
        <Text className="text-xs font-medium text-rose-500">{error}</Text>
      ) : helperText ? (
        <Text className={cn("text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}
