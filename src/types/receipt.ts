export type ReceiptType = "warranty" | "bill" | "docs";
export type HomeTab = ReceiptType;
export type ReceiptViewMode = "compact" | "cards" | "grid";
export type SubscriptionPlan = "free" | "monthly" | "annual" | "lifetime";
export type AttachmentKind =
  | "image"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "file";

export interface AttachmentItem {
  id: string;
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
  extension: string;
  kind: AttachmentKind;
}

export interface Receipt {
  id: string;
  title: string;
  purchaseDate: string;
  category: string;
  amount?: number;
  warrantyExpiryDate?: string;
  documentExpiryDate?: string;
  billDueDate?: string;
  description?: string;
  attachments: AttachmentItem[];
  type: ReceiptType;
  currencyCode: string;
  createdAt: string;
  updatedAt: string;
}
