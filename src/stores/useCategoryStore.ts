import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { DEFAULT_CATEGORIES } from "../constants/defaultCategories";
import { ReceiptType } from "../types/receipt";

interface CategoryState {
  categories: Record<ReceiptType, string[]>;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  ensureDefaults: () => void;
  addCategory: (type: ReceiptType, value: string) => void;
  editCategory: (type: ReceiptType, currentValue: string, nextValue: string) => void;
  removeCategory: (type: ReceiptType, value: string) => void;
  replaceAll: (categories: Record<ReceiptType, string[]>) => void;
}

function mergeDefaults(categories: Record<ReceiptType, string[]>) {
  return {
    warranty: Array.from(
      new Set([...categories.warranty, ...DEFAULT_CATEGORIES.warranty])
    ),
    bill: Array.from(new Set([...categories.bill, ...DEFAULT_CATEGORIES.bill])),
    docs: Array.from(new Set([...categories.docs, ...DEFAULT_CATEGORIES.docs]))
  } satisfies Record<ReceiptType, string[]>;
}

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      ensureDefaults: () =>
        set((state) => ({
          categories: mergeDefaults(state.categories)
        })),
      addCategory: (type, value) =>
        set((state) => {
          const trimmed = value.trim();
          if (!trimmed) return state;
          const exists = state.categories[type].some(
            (item) => item.toLowerCase() === trimmed.toLowerCase()
          );
          if (exists) return state;
          return {
            categories: {
              ...state.categories,
              [type]: [...state.categories[type], trimmed]
            }
          };
        }),
      editCategory: (type, currentValue, nextValue) =>
        set((state) => {
          const trimmed = nextValue.trim();
          if (!trimmed || currentValue === "Miscellaneous") return state;
          return {
            categories: {
              ...state.categories,
              [type]: state.categories[type].map((item) =>
                item === currentValue ? trimmed : item
              )
            }
          };
        }),
      removeCategory: (type, value) =>
        set((state) => {
          if (value === "Miscellaneous") return state;
          return {
            categories: {
              ...state.categories,
              [type]: state.categories[type].filter((item) => item !== value)
            }
          };
        }),
      replaceAll: (categories) =>
        set({
          categories: mergeDefaults(categories)
        })
    }),
    {
      name: "receipt-box-categories",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hasHydrated, setHasHydrated, ...rest }) => rest,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        state?.ensureDefaults();
      }
    }
  )
);
