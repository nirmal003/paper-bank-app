import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { BackupSubscriptionSnapshot } from "../types/backup";
import { SubscriptionPlan } from "../types/receipt";

interface SubscriptionState {
  isPro: boolean;
  plan: SubscriptionPlan;
  trialEndsAt?: string;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  activatePlan: (plan: Exclude<SubscriptionPlan, "free">) => void;
  disablePro: () => void;
  applyImportedSnapshot: (snapshot: Partial<BackupSubscriptionSnapshot>) => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set) => ({
      isPro: false,
      plan: "free",
      trialEndsAt: undefined,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      activatePlan: (plan) =>
        set({
          isPro: true,
          plan,
          trialEndsAt:
            plan === "monthly" || plan === "annual"
              ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
              : undefined
        }),
      disablePro: () =>
        set({
          isPro: false,
          plan: "free",
          trialEndsAt: undefined
        }),
      applyImportedSnapshot: (snapshot) =>
        set((state) => ({
          isPro: snapshot.isPro ?? state.isPro,
          plan: snapshot.plan ?? state.plan,
          trialEndsAt: snapshot.trialEndsAt ?? state.trialEndsAt
        }))
    }),
    {
      name: "receipt-box-subscription",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hasHydrated, setHasHydrated, ...rest }) => rest,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
