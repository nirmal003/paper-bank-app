import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMemo, useState } from "react";

import { RootStackParamList } from "../navigation/AppNavigator";
import { APP_LIMITS, MAX_FREE_FILE_SIZE_MB } from "../constants/appConfig";
import { useCategoryStore } from "../stores/useCategoryStore";
import { useReceiptsStore } from "../stores/useReceiptsStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { AttachmentItem, ReceiptType } from "../types/receipt";
import { capturePhotoAttachment, pickDocumentAttachments, pickImageAttachments, removeStoredAttachment } from "../utils/files";
import { cn } from "../utils/cn";
import { getAttachmentLimit, getReminderSummary } from "../utils/premium";
import { isAdsEnabled } from "../constants/ads";
import { DateField } from "../components/DateField";
import { FormField } from "../components/FormField";
import { NativeAdCard } from "../components/NativeAdCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { SelectionModal } from "../components/SelectionModal";

type Props = NativeStackScreenProps<RootStackParamList, "ReceiptForm">;

function TypePill({
  label,
  selected,
  onPress
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      className={cn(
        "rounded-full px-4 py-2",
        selected ? "bg-brand-600" : "bg-slate-200"
      )}
      onPress={onPress}
    >
      <Text className={selected ? "text-sm font-semibold text-white" : "text-sm font-medium text-slate-700"}>
        {label}
      </Text>
    </Pressable>
  );
}

function AttachmentActionButton({
  icon,
  label,
  isDark,
  onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  isDark: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      className={cn(
        "h-14 w-14 items-center justify-center rounded-2xl border active:opacity-80",
        isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
      )}
      onPress={onPress}
    >
      <Ionicons
        name={icon}
        size={22}
        color={isDark ? "#ffffff" : "#1a6ff5"}
      />
    </Pressable>
  );
}

export function ReceiptFormScreen({ navigation, route }: Props) {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const languageCode = useSettingsStore((state) => state.languageCode);
  const currencyCode = useSettingsStore((state) => state.currencyCode);
  const completeQuickStart = useSettingsStore((state) => state.completeQuickStart);
  const isPro = useSubscriptionStore((state) => state.isPro);
  const categories = useCategoryStore((state) => state.categories);
  const receipts = useReceiptsStore((state) => state.receipts);
  const addReceipt = useReceiptsStore((state) => state.addReceipt);
  const updateReceipt = useReceiptsStore((state) => state.updateReceipt);
  const removeReceipt = useReceiptsStore((state) => state.removeReceipt);
  const isDark = themeMode === "dark";
  const showNativeAd = !isPro && isAdsEnabled && route.params.mode === "create";

  const isEditMode = route.params.mode === "edit";
  const currentReceiptId = isEditMode ? route.params.receiptId : null;
  const existingReceipt = currentReceiptId
    ? receipts.find((receipt) => receipt.id === currentReceiptId) ?? null
    : null;
  const existingAttachmentIds = useMemo(
    () => new Set(existingReceipt?.attachments.map((item) => item.id) ?? []),
    [existingReceipt]
  );

  const [receiptType, setReceiptType] = useState<ReceiptType>(
    existingReceipt?.type ?? (!isEditMode ? route.params.receiptType : "warranty")
  );
  const [title, setTitle] = useState(existingReceipt?.title ?? "");
  const [purchaseDate, setPurchaseDate] = useState(
    existingReceipt?.purchaseDate ?? new Date().toISOString()
  );
  const [category, setCategory] = useState(
    existingReceipt?.category ?? categories[receiptType][0] ?? "Miscellaneous"
  );
  const [amount, setAmount] = useState(
    existingReceipt?.amount !== undefined ? String(existingReceipt.amount) : ""
  );
  const [warrantyExpiryDate, setWarrantyExpiryDate] = useState(
    existingReceipt?.warrantyExpiryDate
  );
  const [documentExpiryDate, setDocumentExpiryDate] = useState(
    existingReceipt?.documentExpiryDate
  );
  const [billDueDate, setBillDueDate] = useState(existingReceipt?.billDueDate);
  const [description, setDescription] = useState(existingReceipt?.description ?? "");
  const [attachments, setAttachments] = useState<AttachmentItem[]>(
    existingReceipt?.attachments ?? []
  );
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const currentCategories = categories[receiptType] ?? ["Miscellaneous"];

  const titleText =
    route.params.mode === "edit"
      ? receiptType === "docs"
        ? "Edit document"
        : receiptType === "bill"
          ? "Edit bill"
          : "Edit warranty"
      : receiptType === "docs"
        ? "Add document"
        : receiptType === "bill"
          ? "Add bill"
          : "Add warranty";

  const totalAttachmentMb = useMemo(
    () => attachments.reduce((sum, item) => sum + (item.size ?? 0), 0) / (1024 * 1024),
    [attachments]
  );

  if (route.params.mode === "edit" && !existingReceipt) {
    return (
      <SafeAreaView className={cn("flex-1 items-center justify-center", isDark ? "bg-slate-950" : "bg-slate-50")}>
        <Text className={cn("text-base", isDark ? "text-white" : "text-slate-950")}>
          Receipt not found.
        </Text>
      </SafeAreaView>
    );
  }

  const changeType = (nextType: ReceiptType) => {
    setReceiptType(nextType);
    setCategory(categories[nextType][0] ?? "Miscellaneous");
    if (nextType !== "warranty") setWarrantyExpiryDate(undefined);
    if (nextType !== "bill") setBillDueDate(undefined);
    if (nextType !== "docs") setDocumentExpiryDate(undefined);
  };

  const appendAttachments = async (factory: () => Promise<AttachmentItem[]>) => {
    try {
      setSaving(true);
      const next = await factory();
      setAttachments((current) => [...current, ...next]);
    } catch (error) {
      Alert.alert("Attachment error", error instanceof Error ? error.message : "Unable to add files.");
    } finally {
      setSaving(false);
    }
  };

  const validateBeforeSave = () => {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a title before saving.");
      return false;
    }

    if (attachments.length === 0) {
      Alert.alert("Missing file", "Please add at least one file before saving.");
      return false;
    }

    if (receiptType === "bill" && !billDueDate) {
      Alert.alert("Missing due date", "Bills need a due date.");
      return false;
    }

    const amountValue = amount.trim() ? Number(amount) : undefined;
    if (amount.trim() && (amountValue === undefined || Number.isNaN(amountValue))) {
      Alert.alert("Invalid amount", "Please enter a valid amount.");
      return false;
    }

    if (!isPro) {
      const limit = APP_LIMITS[receiptType];
      const existingCount = receipts.filter(
        (receipt) =>
          receipt.type === receiptType &&
          receipt.id !== (currentReceiptId ?? "")
      ).length;

      if (route.params.mode === "create" && existingCount >= limit.freeItems) {
        Alert.alert(
          "Free plan limit reached",
          `The free plan allows up to ${limit.freeItems} ${receiptType} items.`
        );
        navigation.navigate("Subscription", { returnTo: "Home" });
        return false;
      }

      if (attachments.length > limit.freeFiles) {
        Alert.alert(
          "Attachment limit reached",
          `The free plan allows ${limit.freeFiles} file per ${receiptType}.`
        );
        navigation.navigate("Subscription", { returnTo: "Home" });
        return false;
      }

      if (totalAttachmentMb > MAX_FREE_FILE_SIZE_MB) {
        Alert.alert(
          "File size limit reached",
          `Free plans can store up to ${MAX_FREE_FILE_SIZE_MB} MB per item.`
        );
        navigation.navigate("Subscription", { returnTo: "Home" });
        return false;
      }
    }

    return true;
  };

  const save = async () => {
    if (!validateBeforeSave()) return;
    setSaving(true);
    try {
      const draft = {
        title: title.trim(),
        purchaseDate,
        category,
        amount: amount.trim() ? Number(amount) : undefined,
        warrantyExpiryDate: receiptType === "warranty" ? warrantyExpiryDate : undefined,
        documentExpiryDate: receiptType === "docs" ? documentExpiryDate : undefined,
        billDueDate: receiptType === "bill" ? billDueDate : undefined,
        description: description.trim() ? description.trim() : undefined,
        attachments,
        type: receiptType,
        currencyCode
      };

      if (route.params.mode === "edit") {
        updateReceipt(route.params.receiptId, draft);
      } else {
        addReceipt(draft);
        if (
          receipts.length === 0 &&
          ((receiptType === "bill" && billDueDate) ||
            (receiptType === "warranty" && warrantyExpiryDate))
        ) {
          completeQuickStart();
        }
      }

      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (route.params.mode !== "edit" || !existingReceipt) return;
    Alert.alert("Delete receipt", "This will remove the receipt and its stored files.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setSaving(true);
          await removeReceipt(existingReceipt.id);
          setSaving(false);
          navigation.goBack();
        }
      }
    ]);
  };

  return (
    <SafeAreaView className={cn("flex-1", isDark ? "bg-slate-950" : "bg-slate-50")}>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={isDark ? "#ffffff" : "#0f172a"}
          />
        </Pressable>
        <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
          {titleText}
        </Text>
        {route.params.mode === "edit" ? (
          <Pressable onPress={confirmDelete}>
            <Ionicons name="trash-outline" size={20} color="#f43f5e" />
          </Pressable>
        ) : (
          <View className="w-5" />
        )}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6 flex-row gap-2">
          <TypePill
            label="Warranty"
            selected={receiptType === "warranty"}
            onPress={() => changeType("warranty")}
          />
          <TypePill
            label="Bills"
            selected={receiptType === "bill"}
            onPress={() => changeType("bill")}
          />
          <TypePill
            label="Docs"
            selected={receiptType === "docs"}
            onPress={() => changeType("docs")}
          />
        </View>

        <View className="gap-5">
          <FormField
            label="Title"
            value={title}
            onChangeText={setTitle}
            isDark={isDark}
            placeholder="MacBook Pro warranty"
          />

          {receiptType !== "docs" ? (
            <DateField
              label="Purchase date"
              value={purchaseDate}
              languageCode={languageCode}
              isDark={isDark}
              onChange={setPurchaseDate}
            />
          ) : null}

          <View className="gap-2">
            <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-900")}>
              Category
            </Text>
            <Pressable
              className={cn(
                "rounded-2xl border px-4 py-3",
                isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
              )}
              onPress={() => setCategoryModalVisible(true)}
            >
              <Text className={cn("text-base", isDark ? "text-white" : "text-slate-950")}>
                {category}
              </Text>
            </Pressable>
          </View>

          {receiptType === "warranty" ? (
            <DateField
              label="Warranty expiry"
              value={warrantyExpiryDate}
              languageCode={languageCode}
              isDark={isDark}
              onChange={setWarrantyExpiryDate}
            />
          ) : null}

          {receiptType === "bill" ? (
            <DateField
              label="Bill due date"
              value={billDueDate}
              languageCode={languageCode}
              isDark={isDark}
              onChange={setBillDueDate}
            />
          ) : null}

          {receiptType === "docs" ? (
            <DateField
              label="Document expiry"
              value={documentExpiryDate}
              languageCode={languageCode}
              isDark={isDark}
              onChange={setDocumentExpiryDate}
            />
          ) : null}

          <View
            className={cn(
              "rounded-3xl border p-4",
              isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
            )}
          >
            <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-950")}>
              Reminder behavior
            </Text>
            <Text className={cn("mt-2 text-sm leading-6", isDark ? "text-slate-400" : "text-slate-500")}>
              {getReminderSummary(receiptType, isPro)}
            </Text>
          </View>

          {receiptType !== "docs" ? (
            <FormField
              label="Amount"
              value={amount}
              onChangeText={setAmount}
              isDark={isDark}
              keyboardType="decimal-pad"
              placeholder={currencyCode === "INR" ? "1999.00" : "49.99"}
            />
          ) : null}

          <View className="gap-3">
            <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-900")}>
              Attachments
            </Text>
            <View className="flex-row flex-wrap gap-3">
              <AttachmentActionButton
                icon="document-attach-outline"
                label="Add files"
                isDark={isDark}
                onPress={() => appendAttachments(pickDocumentAttachments)}
              />
              <AttachmentActionButton
                icon="images-outline"
                label="Add from gallery"
                isDark={isDark}
                onPress={() => appendAttachments(pickImageAttachments)}
              />
              <AttachmentActionButton
                icon="camera-outline"
                label="Capture with camera"
                isDark={isDark}
                onPress={() => appendAttachments(capturePhotoAttachment)}
              />
            </View>

            {attachments.length > 0 ? (
              <View className="gap-3">
                {attachments.map((attachment) => (
                  <View
                    key={attachment.id}
                    className={cn(
                      "flex-row items-center gap-3 rounded-3xl border p-3",
                      isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
                    )}
                  >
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
                      <Text className={cn("mt-1 text-xs", isDark ? "text-slate-400" : "text-slate-500")}>
                        {attachment.size
                          ? `${Math.max(1, Math.round(attachment.size / 1024))} KB`
                          : "Saved locally"}
                      </Text>
                    </View>
                    <Pressable
                      onPress={async () => {
                        if (!existingAttachmentIds.has(attachment.id)) {
                          await removeStoredAttachment(attachment);
                        }
                        setAttachments((current) =>
                          current.filter((item) => item.id !== attachment.id)
                        );
                      }}
                    >
                      <Ionicons name="close-circle" size={22} color="#f43f5e" />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <Text className={cn("text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
                Free plan: one attachment and up to {MAX_FREE_FILE_SIZE_MB} MB per record.
              </Text>
            )}
          </View>

          <FormField
            label="Description"
            value={description}
            onChangeText={setDescription}
            isDark={isDark}
            multiline
            numberOfLines={5}
            style={{ textAlignVertical: "top", minHeight: 120 }}
            placeholder="Add notes, seller details, or renewal instructions."
          />

          <View
            className={cn(
              "rounded-3xl border p-4",
              isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
            )}
          >
            <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-950")}>
              Current limits
            </Text>
            <Text className={cn("mt-2 text-sm leading-6", isDark ? "text-slate-400" : "text-slate-500")}>
              {isPro
                ? `Pro allows up to ${getAttachmentLimit(receiptType, true)} files per ${receiptType} and unlocks smart reminders.`
                : `Free allows ${APP_LIMITS[receiptType].freeItems} ${receiptType} records and ${getAttachmentLimit(receiptType, false)} file per record.`}
            </Text>
            {totalAttachmentMb > 0 ? (
              <Text className={cn("mt-1 text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
                Selected file size: {totalAttachmentMb.toFixed(2)} MB
              </Text>
            ) : null}
          </View>

          {showNativeAd ? <NativeAdCard isDark={isDark} /> : null}
        </View>
      </ScrollView>

      <View className={cn("border-t px-5 pb-8 pt-4", isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white")}>
        {saving ? (
          <View className="items-center py-3">
            <ActivityIndicator color="#1a6ff5" />
          </View>
        ) : (
          <View className="flex-row gap-3">
            {route.params.mode === "edit" ? (
              <PrimaryButton
                label="Delete"
                variant="danger"
                fullWidth={false}
                onPress={confirmDelete}
              />
            ) : null}
            <View className="flex-1">
              <PrimaryButton label="Save" onPress={save} />
            </View>
          </View>
        )}
      </View>

      <SelectionModal
        visible={categoryModalVisible}
        title="Choose category"
        options={currentCategories}
        selectedValue={category}
        isDark={isDark}
        onSelect={setCategory}
        onClose={() => setCategoryModalVisible(false)}
      />
    </SafeAreaView>
  );
}

