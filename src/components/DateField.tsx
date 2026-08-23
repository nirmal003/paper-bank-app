import DateTimePicker, {
  DateTimePickerEvent
} from "@react-native-community/datetimepicker";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { useEffect, useState } from "react";

import { cn } from "../utils/cn";
import { formatDate } from "../utils/date";
import { PrimaryButton } from "./PrimaryButton";

interface DateFieldProps {
  label: string;
  value?: string;
  languageCode: string;
  isDark: boolean;
  onChange: (value: string) => void;
}

export function DateField({
  label,
  value,
  languageCode,
  isDark,
  onChange
}: DateFieldProps) {
  const [androidOpen, setAndroidOpen] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);
  const [draftDate, setDraftDate] = useState(new Date(value ?? Date.now()));

  useEffect(() => {
    setDraftDate(new Date(value ?? Date.now()));
  }, [value]);

  const onAndroidChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    setAndroidOpen(false);
    if (selectedDate) {
      onChange(selectedDate.toISOString());
    }
  };

  const cardClasses = cn(
    "rounded-2xl border px-4 py-3",
    isDark ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
  );

  return (
    <View className="gap-2">
      <Text className={cn("text-sm font-semibold", isDark ? "text-white" : "text-slate-900")}>
        {label}
      </Text>
      <Pressable
        className={cardClasses}
        onPress={() => (Platform.OS === "ios" ? setIosOpen(true) : setAndroidOpen(true))}
      >
        <Text className={cn("text-base", isDark ? "text-white" : "text-slate-950")}>
          {formatDate(value, languageCode)}
        </Text>
      </Pressable>

      {androidOpen ? (
        <DateTimePicker
          value={new Date(value ?? Date.now())}
          mode="date"
          onChange={onAndroidChange}
        />
      ) : null}

      <Modal animationType="slide" transparent visible={iosOpen}>
        <View className="flex-1 justify-end bg-black/50">
          <View
            className={cn(
              "rounded-t-3xl border-t px-5 pb-8 pt-5",
              isDark ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-white"
            )}
          >
            <Text className={cn("mb-4 text-lg font-semibold", isDark ? "text-white" : "text-slate-950")}>
              {label}
            </Text>
            <DateTimePicker
              value={draftDate}
              mode="date"
              display="spinner"
              onChange={(_event, selectedDate) => {
                if (selectedDate) setDraftDate(selectedDate);
              }}
            />
            <View className="mt-5 flex-row gap-3">
              <PrimaryButton
                label="Cancel"
                onPress={() => setIosOpen(false)}
                variant="ghost"
                fullWidth={false}
              />
              <PrimaryButton
                label="Done"
                onPress={() => {
                  onChange(draftDate.toISOString());
                  setIosOpen(false);
                }}
                fullWidth={false}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
