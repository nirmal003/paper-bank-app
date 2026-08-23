import { Ionicons } from "@expo/vector-icons";
import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";

import { Receipt } from "../types/receipt";
import { formatDate } from "../utils/date";
import { shareStoredAttachment } from "../utils/files";
import { cn } from "../utils/cn";
import { PrimaryButton } from "./PrimaryButton";

interface ReceiptPreviewModalProps {
  receipt: Receipt | null;
  visible: boolean;
  isDark: boolean;
  languageCode: string;
  onClose: () => void;
  onEdit: (receipt: Receipt) => void;
}

export function ReceiptPreviewModal({
  receipt,
  visible,
  isDark,
  languageCode,
  onClose,
  onEdit
}: ReceiptPreviewModalProps) {
  if (!receipt) return null;

  return (
    <Modal animationType="slide" transparent visible={visible}>
      <View className="flex-1 justify-end bg-black/60">
        <View
          className={cn(
            "max-h-[92%] rounded-t-3xl border-t px-5 pb-8 pt-5",
            isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white"
          )}
        >
          <View className="mb-4 flex-row items-start justify-between gap-4">
            <View className="flex-1">
              <Text className={cn("text-xl font-semibold", isDark ? "text-white" : "text-slate-950")}>
                {receipt.title}
              </Text>
              <Text className={cn("mt-1 text-sm", isDark ? "text-slate-400" : "text-slate-500")}>
                {receipt.category}
              </Text>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons
                name="close"
                size={22}
                color={isDark ? "#cbd5e1" : "#475569"}
              />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="mb-4 flex-row flex-wrap gap-2">
              <View className="rounded-full bg-brand-500/10 px-3 py-1">
                <Text className="text-xs font-semibold text-brand-500">
                  Added {formatDate(receipt.createdAt, languageCode)}
                </Text>
              </View>
              {receipt.warrantyExpiryDate ? (
                <View className="rounded-full bg-amber-500/10 px-3 py-1">
                  <Text className="text-xs font-semibold text-amber-500">
                    Expires {formatDate(receipt.warrantyExpiryDate, languageCode)}
                  </Text>
                </View>
              ) : null}
              {receipt.billDueDate ? (
                <View className="rounded-full bg-brand-500/10 px-3 py-1">
                  <Text className="text-xs font-semibold text-brand-500">
                    Due {formatDate(receipt.billDueDate, languageCode)}
                  </Text>
                </View>
              ) : null}
              {receipt.documentExpiryDate ? (
                <View className="rounded-full bg-emerald-500/10 px-3 py-1">
                  <Text className="text-xs font-semibold text-emerald-500">
                    Valid until {formatDate(receipt.documentExpiryDate, languageCode)}
                  </Text>
                </View>
              ) : null}
            </View>

            {receipt.description ? (
              <View
                className={cn(
                  "mb-5 rounded-3xl border p-4",
                  isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-slate-50"
                )}
              >
                <Text className={cn("text-sm leading-6", isDark ? "text-slate-300" : "text-slate-600")}>
                  {receipt.description}
                </Text>
              </View>
            ) : null}

            <View className="gap-3">
              {receipt.attachments.map((attachment) => (
                <View
                  key={attachment.id}
                  className={cn(
                    "rounded-3xl border p-4",
                    isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
                  )}
                >
                  <View className="flex-row items-center gap-4">
                    {attachment.kind === "image" ? (
                      <Image
                        source={{ uri: attachment.uri }}
                        className="h-16 w-16 rounded-2xl"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/10">
                        <Ionicons
                          name={
                            attachment.kind === "pdf"
                              ? "document-attach-outline"
                              : attachment.kind === "spreadsheet"
                                ? "grid-outline"
                                : "document-text-outline"
                          }
                          size={24}
                          color="#1a6ff5"
                        />
                      </View>
                    )}
                    <View className="flex-1">
                      <Text
                        numberOfLines={1}
                        className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-950")}
                      >
                        {attachment.name}
                      </Text>
                      <Text className={cn("mt-1 text-xs uppercase", isDark ? "text-slate-500" : "text-slate-400")}>
                        {attachment.extension}
                      </Text>
                      <Text className={cn("mt-1 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
                        {attachment.size ? `${Math.max(1, Math.round(attachment.size / 1024))} KB` : "Saved locally"}
                      </Text>
                    </View>
                    <Pressable
                      className="rounded-full bg-brand-500/10 px-3 py-2"
                      onPress={() => {
                        shareStoredAttachment(attachment).catch(() => undefined);
                      }}
                    >
                      <Text className="text-xs font-semibold text-brand-500">Share</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          <View className="mt-5 flex-row gap-3">
            <PrimaryButton label="Close" variant="ghost" onPress={onClose} />
            <PrimaryButton label="Edit" onPress={() => onEdit(receipt)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
