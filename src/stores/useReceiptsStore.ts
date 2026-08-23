import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { Receipt } from "../types/receipt";
import { removeStoredAttachment } from "../utils/files";
import { createId } from "../utils/id";

type ReceiptDraft = Omit<Receipt, "id" | "createdAt" | "updatedAt">;

interface ReceiptState {
  receipts: Receipt[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addReceipt: (draft: ReceiptDraft) => string;
  updateReceipt: (receiptId: string, draft: ReceiptDraft) => void;
  removeReceipt: (receiptId: string) => Promise<void>;
  clearAll: () => Promise<void>;
  importSnapshot: (receipts: Receipt[]) => Promise<void>;
}

export const useReceiptsStore = create<ReceiptState>()(
  persist(
    (set, get) => ({
      receipts: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      addReceipt: (draft) => {
        const now = new Date().toISOString();
        const receipt = {
          ...draft,
          id: createId("receipt"),
          createdAt: now,
          updatedAt: now
        } satisfies Receipt;
        set((state) => ({ receipts: [receipt, ...state.receipts] }));
        return receipt.id;
      },
      updateReceipt: (receiptId, draft) =>
        set((state) => {
          const current = state.receipts.find((receipt) => receipt.id === receiptId);
          if (current) {
            const nextAttachmentIds = new Set(draft.attachments.map((item) => item.id));
            const removedAttachments = current.attachments.filter(
              (item) => !nextAttachmentIds.has(item.id)
            );
            void Promise.all(removedAttachments.map(removeStoredAttachment));
          }

          return {
            receipts: state.receipts.map((receipt) =>
              receipt.id === receiptId
                ? {
                    ...receipt,
                    ...draft,
                    id: receiptId,
                    updatedAt: new Date().toISOString()
                  }
                : receipt
            )
          };
        }),
      removeReceipt: async (receiptId) => {
        const receipt = get().receipts.find((item) => item.id === receiptId);
        if (receipt) {
          await Promise.all(receipt.attachments.map(removeStoredAttachment));
        }
        set((state) => ({
          receipts: state.receipts.filter((item) => item.id !== receiptId)
        }));
      },
      clearAll: async () => {
        const attachments = get().receipts.flatMap((receipt) => receipt.attachments);
        await Promise.all(attachments.map(removeStoredAttachment));
        set({ receipts: [] });
      },
      importSnapshot: async (receipts) => {
        const currentAttachments = get().receipts.flatMap((receipt) => receipt.attachments);
        await Promise.all(currentAttachments.map(removeStoredAttachment));
        set({ receipts });
      }
    }),
    {
      name: "receipt-box-receipts",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hasHydrated, setHasHydrated, ...rest }) => rest,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
