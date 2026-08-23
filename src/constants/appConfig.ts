import { ReceiptType } from "../types/receipt";

export const APP_NAME = "Paper Bank";
export const APP_PRO_NAME = "Paper Bank Pro";

export const APP_LIMITS: Record<
  ReceiptType,
  { freeItems: number; freeFiles: number; proFiles: number }
> = {
  warranty: { freeItems: 5, freeFiles: 1, proFiles: 10 },
  bill: { freeItems: 5, freeFiles: 1, proFiles: 10 },
  docs: { freeItems: 5, freeFiles: 1, proFiles: 10 }
};

export const MAX_FREE_FILE_SIZE_MB = 10;
export const FREE_CATEGORY_LIMIT = 8;
export const OFFER_WINDOW_HOURS = 36;

export const THEME = {
  light: {
    background: "bg-slate-50",
    surface: "bg-slate-100",
    card: "bg-white",
    border: "border-slate-200",
    text: "text-slate-950",
    muted: "text-slate-500",
    subtle: "text-slate-400"
  },
  dark: {
    background: "bg-slate-950",
    surface: "bg-slate-900",
    card: "bg-slate-900",
    border: "border-slate-800",
    text: "text-white",
    muted: "text-slate-400",
    subtle: "text-slate-500"
  }
} as const;
