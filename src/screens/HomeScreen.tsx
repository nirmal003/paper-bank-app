import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useMemo, useState } from "react";

import { RootStackParamList } from "../navigation/AppNavigator";
import { useCategoryStore } from "../stores/useCategoryStore";
import { useReceiptsStore } from "../stores/useReceiptsStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { HomeTab } from "../types/receipt";
import { cn } from "../utils/cn";
import { filterReceipts, getFilterOptions, HomeFilter } from "../utils/receipts";
import { QuickStartCard } from "../components/QuickStartCard";
import { ReceiptCard } from "../components/ReceiptCard";
import { SelectionModal } from "../components/SelectionModal";
import { ReceiptPreviewModal } from "../components/ReceiptPreviewModal";
import { useI18n } from "../hooks/useI18n";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

const TAB_ITEMS: Array<{ key: HomeTab; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: "warranty", label: "Warranty", icon: "shield-checkmark-outline" },
  { key: "bill", label: "Bills", icon: "receipt-outline" },
  { key: "docs", label: "Docs", icon: "document-text-outline" }
];

function DocsPill({
  label,
  isDark
}: {
  label: string;
  isDark: boolean;
}) {
  return (
    <View
      className={cn(
        "rounded-full px-3 py-2",
        isDark ? "bg-white/10" : "bg-white/20"
      )}
    >
      <Text className="text-xs font-semibold text-white">{label}</Text>
    </View>
  );
}

function DocsFeatureRow({
  icon,
  title,
  description,
  iconClass,
  iconColor,
  isDark
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  iconClass: string;
  iconColor: string;
  isDark: boolean;
}) {
  return (
    <View className="flex-row items-start gap-3">
      <View className={cn("mt-1 h-10 w-10 items-center justify-center rounded-2xl", iconClass)}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View className="flex-1">
        <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-950")}>
          {title}
        </Text>
        <Text className={cn("mt-1 text-sm leading-6", isDark ? "text-slate-400" : "text-slate-500")}>
          {description}
        </Text>
      </View>
    </View>
  );
}

function DocsEmptyState({ isDark }: { isDark: boolean }) {
  return (
    <View className="mx-4 gap-4">
      <View
        className={cn(
          "overflow-hidden rounded-[32px] p-6",
          isDark ? "bg-brand-950" : "bg-brand-600"
        )}
      >
        <View className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
        <View className="absolute -bottom-10 left-8 h-24 w-24 rounded-full bg-slate-950/10" />

        <View className="h-14 w-14 items-center justify-center rounded-[20px] bg-white/15">
          <Ionicons name="document-lock-outline" size={24} color="#ffffff" />
        </View>

        <Text className="mt-5 text-2xl font-black text-white">
          Your secure document drawer
        </Text>
        <Text className="mt-3 text-sm leading-6 text-white/80">
          Keep IDs, insurance papers, certificates, and contracts in one searchable place so renewals and expiry dates never disappear into folders.
        </Text>

        <View className="mt-5 flex-row flex-wrap gap-2">
          <DocsPill label="ID cards" isDark={isDark} />
          <DocsPill label="Insurance" isDark={isDark} />
          <DocsPill label="Certificates" isDark={isDark} />
          <DocsPill label="Contracts" isDark={isDark} />
        </View>
      </View>

      <View
        className={cn(
          "rounded-3xl border p-5",
          isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
        )}
      >
        <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
          Why docs matter
        </Text>

        <View className="mt-4 gap-4">
          <DocsFeatureRow
            icon="time-outline"
            title="Expiry dates stay visible"
            description="Track passport, license, and policy dates beside the files you actually need when it is time to renew."
            iconClass={isDark ? "bg-brand-500/15" : "bg-brand-500/10"}
            iconColor="#1a6ff5"
            isDark={isDark}
          />
          <DocsFeatureRow
            icon="folder-open-outline"
            title="Everything lives in one archive"
            description="No more switching between gallery folders, downloads, and chat attachments to find one document."
            iconClass={isDark ? "bg-emerald-500/15" : "bg-emerald-500/10"}
            iconColor="#10b981"
            isDark={isDark}
          />
          <DocsFeatureRow
            icon="shield-checkmark-outline"
            title="Ready when support asks for proof"
            description="Open the exact file quickly during claims, renewals, verifications, or customer support calls."
            iconClass={isDark ? "bg-amber-500/15" : "bg-amber-500/10"}
            iconColor="#f59e0b"
            isDark={isDark}
          />
        </View>
      </View>
    </View>
  );
}

export function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { t, languageCode } = useI18n();
  const themeMode = useSettingsStore((state) => state.themeMode);
  const selectedTab = useSettingsStore((state) => state.selectedHomeTab);
  const receiptViewMode = useSettingsStore((state) => state.receiptViewMode);
  const setSelectedHomeTab = useSettingsStore((state) => state.setSelectedHomeTab);
  const cycleReceiptViewMode = useSettingsStore((state) => state.cycleReceiptViewMode);
  const quickStartCompleted = useSettingsStore((state) => state.quickStartCompleted);
  const quickStartDismissed = useSettingsStore((state) => state.quickStartDismissed);
  const dismissQuickStart = useSettingsStore((state) => state.dismissQuickStart);
  const offerEndsAt = useSettingsStore((state) => state.offerEndsAt);
  const receipts = useReceiptsStore((state) => state.receipts);
  const categories = useCategoryStore((state) => state.categories);
  const isPro = useSubscriptionStore((state) => state.isPro);
  const isDark = themeMode === "dark";

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<HomeFilter>("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [previewReceiptId, setPreviewReceiptId] = useState<string | null>(null);

  const previewReceipt = receipts.find((receipt) => receipt.id === previewReceiptId) ?? null;

  const filteredReceipts = useMemo(
    () => filterReceipts(receipts, selectedTab, activeFilter, searchQuery, selectedCategory),
    [activeFilter, receipts, searchQuery, selectedCategory, selectedTab]
  );

  const showQuickStart =
    receipts.length === 0 && !quickStartCompleted && !quickStartDismissed;

  const showOfferBanner =
    !isPro && offerEndsAt && new Date(offerEndsAt).getTime() > Date.now();
  const bottomBarInset = Math.max(92, 68 + insets.bottom);
  const emptyStateBottomInset = bottomBarInset + 24;
  const receiptListBottomInset = bottomBarInset + 20;
  const fabBottomOffset = Math.max(24, insets.bottom + 12);
  const createLabel = selectedTab === "docs" ? "Add document" : "Add receipt";

  const offerLabel = useMemo(() => {
    if (!offerEndsAt) return null;
    const diff = new Date(offerEndsAt).getTime() - Date.now();
    if (diff <= 0) return null;
    const totalHours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return days > 0 ? `${days}d ${hours}h left` : `${hours}h left`;
  }, [offerEndsAt]);

  const currentCategories = ["All", ...(categories[selectedTab] ?? [])];

  const switchTab = (tab: HomeTab) => {
    setSelectedHomeTab(tab);
    setActiveFilter("All");
    setSelectedCategory("All");
  };

  const openReceipt = (receiptId: string) => {
    const receipt = receipts.find((item) => item.id === receiptId);
    if (!receipt) return;
    if (receipt.type === "docs") {
      setPreviewReceiptId(receipt.id);
      return;
    }
    navigation.navigate("ReceiptForm", { mode: "edit", receiptId: receipt.id });
  };

  const viewIcon =
    receiptViewMode === "compact"
      ? "list-outline"
      : receiptViewMode === "grid"
        ? "grid-outline"
        : "albums-outline";

  return (
    <SafeAreaView className={cn("flex-1", isDark ? "bg-slate-950" : "bg-slate-50")}>
      <View className="flex-1">
        <View className="px-4 pb-3 pt-2">
          <View className="mb-4 flex-row items-center justify-between">
            <Pressable onPress={() => navigation.navigate("Settings")}>
              <Ionicons
                name="settings-outline"
                size={22}
                color={isDark ? "#ffffff" : "#0f172a"}
              />
            </Pressable>

            <View className="flex-row items-center gap-2">
              <Text className={cn("text-2xl font-bold", isDark ? "text-white" : "text-slate-950")}>
                Paper
              </Text>
              <Text className="text-2xl font-bold text-brand-600">Bank</Text>
              <Pressable
                className="rounded-full bg-brand-500/10 px-3 py-1"
                onPress={() => navigation.navigate("Subscription", { returnTo: "Home" })}
              >
                <Text className="text-xs font-semibold text-brand-500">
                  {isPro ? "Pro active" : "Upgrade"}
                </Text>
              </Pressable>
            </View>

            <Pressable onPress={() => setFilterModalVisible(true)}>
              <Ionicons
                name="options-outline"
                size={22}
                color={isDark ? "#ffffff" : "#0f172a"}
              />
            </Pressable>
          </View>

          <View className="flex-row items-center gap-3">
            <View
              className={cn(
                "flex-1 flex-row items-center rounded-2xl border px-4",
                isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
              )}
            >
              <Ionicons
                name="search-outline"
                size={18}
                color={isDark ? "#94a3b8" : "#64748b"}
              />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t("search")}
                placeholderTextColor={isDark ? "#64748b" : "#94a3b8"}
                className={cn(
                  "ml-3 flex-1 py-3 text-base",
                  isDark ? "text-white" : "text-slate-950"
                )}
              />
            </View>

            <Pressable
              className={cn(
                "h-12 w-12 items-center justify-center rounded-2xl border",
                isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
              )}
              onPress={cycleReceiptViewMode}
            >
              <Ionicons
                name={viewIcon}
                size={18}
                color={isDark ? "#ffffff" : "#0f172a"}
              />
            </Pressable>
          </View>
        </View>

        {showOfferBanner ? (
          <Pressable
            className="mx-4 mb-3 rounded-3xl bg-brand-600 px-4 py-4"
            onPress={() => navigation.navigate("Subscription", { returnTo: "Home" })}
          >
            <Text className="text-sm font-semibold text-white">
              Limited-time Pro offer
            </Text>
            <Text className="mt-1 text-xs text-white/80">
              Unlock unlimited files and migration-ready premium flows. {offerLabel}
            </Text>
          </Pressable>
        ) : null}

        <View className="px-4 pb-3">
          <FlatList
            data={getFilterOptions(selectedTab)}
            horizontal
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => {
              const selected = item === activeFilter;
              return (
                <Pressable
                  className={cn(
                    "mr-3 rounded-full border px-4 py-2",
                    selected
                      ? "border-brand-500 bg-brand-500/10"
                      : isDark
                        ? "border-slate-800 bg-slate-900"
                        : "border-slate-200 bg-white"
                  )}
                  onPress={() => setActiveFilter(item)}
                >
                  <Text
                    className={cn(
                      "text-sm font-medium",
                      selected
                        ? "text-brand-500"
                        : isDark
                          ? "text-slate-300"
                          : "text-slate-600"
                    )}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>

        {filteredReceipts.length === 0 ? (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: showQuickStart || selectedTab === "docs" ? "flex-start" : "center",
              paddingTop: selectedTab === "docs" ? 12 : 24,
              paddingBottom: emptyStateBottomInset
            }}
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-4">
              {showQuickStart ? (
                <QuickStartCard
                  isDark={isDark}
                  onAddBill={() =>
                    navigation.navigate("ReceiptForm", {
                      mode: "create",
                      receiptType: "bill"
                    })
                  }
                  onAddWarranty={() =>
                    navigation.navigate("ReceiptForm", {
                      mode: "create",
                      receiptType: "warranty"
                    })
                  }
                  onDismiss={dismissQuickStart}
                />
              ) : (
                <View className="px-8">
                  <Text className={cn("text-center text-base", isDark ? "text-slate-400" : "text-slate-500")}>
                    {selectedTab === "docs"
                      ? "Build a searchable archive for the documents you reach for most."
                      : "Add your first receipt to start tracking files and reminders."}
                  </Text>
                </View>
              )}

              {selectedTab === "docs" ? <DocsEmptyState isDark={isDark} /> : null}
            </View>
          </ScrollView>
        ) : (
          <FlatList
            key={receiptViewMode}
            data={filteredReceipts}
            numColumns={receiptViewMode === "grid" ? 2 : 1}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingBottom: receiptListBottomInset
            }}
            columnWrapperStyle={
              receiptViewMode === "grid"
                ? { gap: 12, justifyContent: "space-between" }
                : undefined
            }
            renderItem={({ item, index }) => (
              <View
                style={{
                  flex: receiptViewMode === "grid" ? 1 : undefined,
                  marginBottom: 12,
                  marginLeft: receiptViewMode === "grid" && index % 2 === 1 ? 0 : 0
                }}
              >
                <ReceiptCard
                  receipt={item}
                  mode={receiptViewMode}
                  languageCode={languageCode}
                  isDark={isDark}
                  onPress={() => openReceipt(item.id)}
                />
              </View>
            )}
          />
        )}

        <View
          className={cn(
            "absolute bottom-0 left-0 right-0 border-x border-t px-5 pb-5 pt-3",
            isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white"
          )}
          style={{
            paddingBottom: Math.max(20, insets.bottom + 8),
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            shadowColor: "#0f172a",
            shadowOffset: { width: 0, height: -8 },
            shadowOpacity: isDark ? 0.35 : 0.08,
            shadowRadius: 18,
            elevation: 18
          }}
        >
          <View className="flex-row items-center justify-between">
            {TAB_ITEMS.map((tab) => {
              const selected = tab.key === selectedTab;
              return (
                <Pressable
                  key={tab.key}
                  className="flex-1 items-center"
                  onPress={() => switchTab(tab.key)}
                >
                  <Ionicons
                    name={tab.icon}
                    size={20}
                    color={selected ? "#1a6ff5" : isDark ? "#64748b" : "#94a3b8"}
                  />
                  <Text
                    className={cn(
                      "mt-1 text-xs font-medium",
                      selected
                        ? "text-brand-500"
                        : isDark
                          ? "text-slate-500"
                          : "text-slate-400"
                    )}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={createLabel}
          accessibilityHint={`Create a new ${selectedTab === "docs" ? "document" : "receipt"} in the current tab.`}
          className={cn(
            "absolute right-4 z-20 h-14 w-14 items-center justify-center rounded-full border active:opacity-80",
            isDark
              ? "border-white/15 bg-slate-950/45"
              : "border-slate-200/90 bg-white/65"
          )}
          onPress={() =>
            navigation.navigate("ReceiptForm", {
              mode: "create",
              receiptType: selectedTab
            })
          }
          style={{
            bottom: fabBottomOffset,
            shadowColor: "#0f172a",
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: isDark ? 0.22 : 0.12,
            shadowRadius: 16,
            elevation: 10
          }}
        >
          <Ionicons name="add" size={24} color="#1a6ff5" />
        </Pressable>
      </View>

      <SelectionModal
        visible={filterModalVisible}
        title={`Filter ${selectedTab} by category`}
        options={currentCategories}
        selectedValue={selectedCategory}
        isDark={isDark}
        onSelect={setSelectedCategory}
        onClose={() => setFilterModalVisible(false)}
      />

      <ReceiptPreviewModal
        receipt={previewReceipt}
        visible={Boolean(previewReceipt)}
        isDark={isDark}
        languageCode={languageCode}
        onClose={() => setPreviewReceiptId(null)}
        onEdit={(receipt) => {
          setPreviewReceiptId(null);
          navigation.navigate("ReceiptForm", { mode: "edit", receiptId: receipt.id });
        }}
      />
    </SafeAreaView>
  );
}
