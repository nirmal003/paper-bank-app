import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";

import { RootStackParamList } from "../navigation/AppNavigator";
import { FREE_CATEGORY_LIMIT } from "../constants/appConfig";
import { useCategoryStore } from "../stores/useCategoryStore";
import { useSettingsStore } from "../stores/useSettingsStore";
import { useSubscriptionStore } from "../stores/useSubscriptionStore";
import { cn } from "../utils/cn";
import { PrimaryButton } from "../components/PrimaryButton";

type Props = NativeStackScreenProps<RootStackParamList, "CategoryManager">;

const NAME_LIMIT = 30;

export function CategoryManagerScreen({ navigation, route }: Props) {
  const themeMode = useSettingsStore((state) => state.themeMode);
  const categoryState = useCategoryStore((state) => state.categories[route.params.receiptType]);
  const addCategory = useCategoryStore((state) => state.addCategory);
  const editCategory = useCategoryStore((state) => state.editCategory);
  const removeCategory = useCategoryStore((state) => state.removeCategory);
  const isPro = useSubscriptionStore((state) => state.isPro);
  const isDark = themeMode === "dark";

  const [modalVisible, setModalVisible] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  const screenTitle = useMemo(() => {
    if (route.params.receiptType === "warranty") return "Warranty categories";
    if (route.params.receiptType === "bill") return "Bill categories";
    return "Document categories";
  }, [route.params.receiptType]);

  const openCreate = () => {
    if (!isPro && categoryState.length >= FREE_CATEGORY_LIMIT) {
      navigation.navigate("Subscription", { returnTo: "Settings" });
      return;
    }
    setEditingCategory(null);
    setDraftName("");
    setModalVisible(true);
  };

  const openEdit = (value: string) => {
    setEditingCategory(value);
    setDraftName(value);
    setModalVisible(true);
  };

  const save = () => {
    const trimmed = draftName.trim();
    if (!trimmed || trimmed.length > NAME_LIMIT) return;

    if (editingCategory) {
      editCategory(route.params.receiptType, editingCategory, trimmed);
    } else {
      addCategory(route.params.receiptType, trimmed);
    }

    setModalVisible(false);
  };

  return (
    <SafeAreaView className={cn("flex-1", isDark ? "bg-slate-950" : "bg-slate-50")}>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={isDark ? "#ffffff" : "#0f172a"} />
        </Pressable>
        <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
          {screenTitle}
        </Text>
        <Pressable onPress={openCreate}>
          <Ionicons name="add" size={22} color="#1a6ff5" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
      >
        <Text className={cn("mb-4 text-sm leading-6", isDark ? "text-slate-400" : "text-slate-500")}>
          Tap a category to edit or delete it. “Miscellaneous” stays protected as a fallback category.
        </Text>

        <View className="gap-3">
          {categoryState.map((category) => (
            <Pressable
              key={category}
              className={cn(
                "rounded-3xl border p-4",
                isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
              )}
              onPress={() => (category === "Miscellaneous" ? undefined : openEdit(category))}
            >
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className={cn("text-base font-semibold", isDark ? "text-white" : "text-slate-950")}>
                    {category}
                  </Text>
                  {category === "Miscellaneous" ? (
                    <Text className={cn("mt-1 text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
                      Default fallback category
                    </Text>
                  ) : null}
                </View>
                {category !== "Miscellaneous" ? (
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color={isDark ? "#94a3b8" : "#64748b"}
                  />
                ) : null}
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <Modal animationType="slide" transparent visible={modalVisible}>
        <View className="flex-1 justify-end bg-black/50">
          <View
            className={cn(
              "rounded-t-3xl border-t px-5 pb-8 pt-5",
              isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white"
            )}
          >
            <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
              {editingCategory ? "Edit category" : "Add category"}
            </Text>
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Category name"
              placeholderTextColor={isDark ? "#64748b" : "#94a3b8"}
              className={cn(
                "mt-4 rounded-2xl border px-4 py-3 text-base",
                isDark ? "border-slate-800 bg-slate-900 text-white" : "border-slate-200 bg-slate-50 text-slate-950"
              )}
            />
            <Text className={cn("mt-2 text-xs", isDark ? "text-slate-500" : "text-slate-400")}>
              {draftName.length}/{NAME_LIMIT} characters
            </Text>

            <View className="mt-5 gap-3">
              <PrimaryButton label="Save" onPress={save} />
              {editingCategory ? (
                <PrimaryButton
                  label="Delete category"
                  variant="danger"
                  onPress={() => {
                    removeCategory(route.params.receiptType, editingCategory);
                    setModalVisible(false);
                  }}
                />
              ) : null}
              <PrimaryButton
                label="Cancel"
                variant="ghost"
                onPress={() => setModalVisible(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
