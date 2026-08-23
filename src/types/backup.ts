import {
  AttachmentKind,
  HomeTab,
  Receipt,
  ReceiptType,
  ReceiptViewMode,
  SubscriptionPlan
} from "./receipt";

export interface EmbeddedAttachment {
  id: string;
  name: string;
  mimeType?: string;
  size?: number;
  extension: string;
  kind: AttachmentKind;
  base64: string;
}

export interface PortableBackupReceipt extends Omit<Receipt, "attachments"> {
  attachments: EmbeddedAttachment[];
}

export interface BackupSettingsSnapshot {
  themeMode: "light" | "dark";
  languageCode: string;
  currencyCode: string;
  currencySymbol: string;
  selectedHomeTab: HomeTab;
  receiptViewMode: ReceiptViewMode;
  remindersEnabled: boolean;
}

export interface BackupSubscriptionSnapshot {
  isPro: boolean;
  plan: SubscriptionPlan;
  trialEndsAt?: string;
}

export interface PortableBackupSnapshot {
  version: 2;
  exportedAt: string;
  portable: true;
  receipts: PortableBackupReceipt[];
  categories: Record<ReceiptType, string[]>;
  settings: BackupSettingsSnapshot;
  subscription: BackupSubscriptionSnapshot;
}
