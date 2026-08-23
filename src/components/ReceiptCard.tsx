import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { Receipt, ReceiptViewMode } from "../types/receipt";
import {
  getReceiptAmountLabel,
  getReceiptStatus,
  getReceiptSubtitle,
  getTimeLeftLabel
} from "../utils/receipts";
import { cn } from "../utils/cn";

interface ReceiptCardProps {
  receipt: Receipt;
  mode: ReceiptViewMode;
  languageCode: string;
  isDark: boolean;
  onPress: () => void;
}

export function ReceiptCard({
  receipt,
  mode,
  languageCode,
  isDark,
  onPress
}: ReceiptCardProps) {
  const status = getReceiptStatus(receipt);
  const amountLabel = getReceiptAmountLabel(receipt);
  const subtitle = getReceiptSubtitle(receipt, languageCode);
  const timeLeft =
    receipt.type === "warranty"
      ? getTimeLeftLabel(receipt.warrantyExpiryDate)
      : receipt.type === "bill"
        ? getTimeLeftLabel(receipt.billDueDate)
        : getTimeLeftLabel(receipt.documentExpiryDate);

  const iconName =
    receipt.type === "warranty"
      ? "shield-checkmark-outline"
      : receipt.type === "bill"
        ? "receipt-outline"
        : "document-text-outline";

  return (
    <Pressable
      className={cn(
        "rounded-3xl border p-4",
        mode === "compact" ? "min-h-[120px]" : "min-h-[160px]",
        isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
      )}
      onPress={onPress}
    >
      <View className="mb-3 flex-row items-start justify-between gap-3">
        <View
          className={cn(
            "h-11 w-11 items-center justify-center rounded-2xl",
            receipt.type === "docs"
              ? "bg-emerald-500/15"
              : receipt.type === "bill"
                ? "bg-brand-500/15"
                : "bg-amber-500/15"
          )}
        >
          <Ionicons
            name={iconName}
            size={20}
            color={receipt.type === "docs" ? "#10b981" : receipt.type === "bill" ? "#1a6ff5" : "#f59e0b"}
          />
        </View>
        <View
          className={cn(
            "rounded-full px-3 py-1",
            status.includes("Expired")
              ? "bg-rose-500/15"
              : status.includes("Soon")
                ? "bg-amber-500/15"
                : "bg-emerald-500/15"
          )}
        >
          <Text
            className={cn(
              "text-xs font-semibold",
              status.includes("Expired")
                ? "text-rose-500"
                : status.includes("Soon")
                  ? "text-amber-500"
                  : "text-emerald-500"
            )}
          >
            {status}
          </Text>
        </View>
      </View>

      <Text
        numberOfLines={mode === "compact" ? 1 : 2}
        className={cn("text-base font-semibold", isDark ? "text-white" : "text-slate-950")}
      >
        {receipt.title}
      </Text>
      <Text
        numberOfLines={1}
        className={cn("mt-1 text-sm", isDark ? "text-slate-400" : "text-slate-500")}
      >
        {receipt.category}
      </Text>
      <Text
        numberOfLines={2}
        className={cn("mt-2 text-sm", isDark ? "text-slate-300" : "text-slate-600")}
      >
        {subtitle}
      </Text>

      <View className="mt-auto flex-row items-center justify-between pt-4">
        <Text className={cn("text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
          {receipt.attachments.length} file{receipt.attachments.length === 1 ? "" : "s"}
        </Text>
        <View className="items-end">
          {amountLabel ? (
            <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-950")}>
              {amountLabel}
            </Text>
          ) : null}
          {timeLeft ? (
            <Text className={cn("text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
              {timeLeft}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
