import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import { cn } from "../utils/cn";

interface SelectionModalProps {
  visible: boolean;
  title: string;
  options: string[];
  selectedValue?: string;
  isDark: boolean;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export function SelectionModal({
  visible,
  title,
  options,
  selectedValue,
  isDark,
  onSelect,
  onClose
}: SelectionModalProps) {
  return (
    <Modal animationType="slide" transparent visible={visible}>
      <View className="flex-1 justify-end bg-black/50">
        <View
          className={cn(
            "max-h-[80%] rounded-t-3xl border-t px-5 pb-8 pt-5",
            isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white"
          )}
        >
          <View className="mb-4 flex-row items-center justify-between">
            <Text className={cn("text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
              {title}
            </Text>
            <Pressable onPress={onClose}>
              <Text className="text-sm font-semibold text-brand-500">Close</Text>
            </Pressable>
          </View>

          <ScrollView className="max-h-[60vh]">
            {options.map((option) => {
              const isSelected = option === selectedValue;
              return (
                <Pressable
                  key={option}
                  className={cn(
                    "mb-3 rounded-2xl border px-4 py-4",
                    isSelected
                      ? "border-brand-500 bg-brand-500/10"
                      : isDark
                        ? "border-slate-800 bg-slate-900"
                        : "border-slate-200 bg-slate-50"
                  )}
                  onPress={() => {
                    onSelect(option);
                    onClose();
                  }}
                >
                  <Text
                    className={cn(
                      "text-base font-medium",
                      isSelected
                        ? "text-brand-500"
                        : isDark
                          ? "text-white"
                          : "text-slate-950"
                    )}
                  >
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
