import {
  BackupSettingsSnapshot,
  BackupSubscriptionSnapshot,
  PortableBackupReceipt,
  PortableBackupSnapshot
} from "../types/backup";
import { AttachmentItem, Receipt, ReceiptType } from "../types/receipt";
import {
  createAttachmentReferenceFromUri,
  embedAttachmentForBackup,
  restoreAttachmentFromBackup
} from "./files";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractCategories(value: unknown) {
  if (!isRecord(value)) return undefined;
  const categories = value as Partial<Record<ReceiptType, unknown>>;
  if (
    Array.isArray(categories.warranty) &&
    Array.isArray(categories.bill) &&
    Array.isArray(categories.docs)
  ) {
    return {
      warranty: categories.warranty.filter((item): item is string => typeof item === "string"),
      bill: categories.bill.filter((item): item is string => typeof item === "string"),
      docs: categories.docs.filter((item): item is string => typeof item === "string")
    } satisfies Record<ReceiptType, string[]>;
  }

  return undefined;
}

function normalizeAttachmentArray(receipt: Record<string, unknown>) {
  if (Array.isArray(receipt.attachments)) {
    return receipt.attachments as Array<
      | AttachmentItem
      | {
          id: string;
          name: string;
          mimeType?: string;
          size?: number;
          extension: string;
          kind: AttachmentItem["kind"];
          base64: string;
        }
    >;
  }

  if (Array.isArray(receipt.imagePaths)) {
    return receipt.imagePaths
      .filter((item): item is string => typeof item === "string")
      .map((uri) => createAttachmentReferenceFromUri(uri));
  }

  return [];
}

function normalizeReceipt(receipt: unknown) {
  if (!isRecord(receipt)) return null;
  if (typeof receipt.id !== "string" || typeof receipt.title !== "string") return null;
  if (typeof receipt.purchaseDate !== "string" || typeof receipt.category !== "string") return null;
  if (typeof receipt.type !== "string" || typeof receipt.currencyCode !== "string") return null;
  if (typeof receipt.createdAt !== "string" || typeof receipt.updatedAt !== "string") return null;

  return {
    id: receipt.id,
    title: receipt.title,
    purchaseDate: receipt.purchaseDate,
    category: receipt.category,
    amount: typeof receipt.amount === "number" ? receipt.amount : undefined,
    warrantyExpiryDate:
      typeof receipt.warrantyExpiryDate === "string" ? receipt.warrantyExpiryDate : undefined,
    documentExpiryDate:
      typeof receipt.documentExpiryDate === "string" ? receipt.documentExpiryDate : undefined,
    billDueDate: typeof receipt.billDueDate === "string" ? receipt.billDueDate : undefined,
    description: typeof receipt.description === "string" ? receipt.description : undefined,
    attachments: normalizeAttachmentArray(receipt),
    type: receipt.type as Receipt["type"],
    currencyCode: receipt.currencyCode,
    createdAt: receipt.createdAt,
    updatedAt: receipt.updatedAt
  };
}

function extractSettings(value: unknown) {
  if (!isRecord(value)) return undefined;

  return {
    themeMode: value.themeMode === "dark" ? "dark" : value.themeMode === "light" ? "light" : undefined,
    languageCode: typeof value.languageCode === "string" ? value.languageCode : undefined,
    currencyCode: typeof value.currencyCode === "string" ? value.currencyCode : undefined,
    currencySymbol: typeof value.currencySymbol === "string" ? value.currencySymbol : undefined,
    selectedHomeTab:
      value.selectedHomeTab === "warranty" ||
      value.selectedHomeTab === "bill" ||
      value.selectedHomeTab === "docs"
        ? value.selectedHomeTab
        : undefined,
    receiptViewMode:
      value.receiptViewMode === "compact" ||
      value.receiptViewMode === "cards" ||
      value.receiptViewMode === "grid"
        ? value.receiptViewMode
        : undefined,
    remindersEnabled:
      typeof value.remindersEnabled === "boolean" ? value.remindersEnabled : undefined
  } satisfies Partial<BackupSettingsSnapshot>;
}

function extractSubscription(value: unknown) {
  if (!isRecord(value)) return undefined;

  return {
    isPro: typeof value.isPro === "boolean" ? value.isPro : undefined,
    plan:
      value.plan === "free" ||
      value.plan === "monthly" ||
      value.plan === "annual" ||
      value.plan === "lifetime"
        ? value.plan
        : undefined,
    trialEndsAt: typeof value.trialEndsAt === "string" ? value.trialEndsAt : undefined
  } satisfies Partial<BackupSubscriptionSnapshot>;
}

export async function createPortableBackupSnapshot(input: {
  receipts: Receipt[];
  categories: Record<ReceiptType, string[]>;
  settings: BackupSettingsSnapshot;
  subscription: BackupSubscriptionSnapshot;
}) {
  const receipts = await Promise.all(
    input.receipts.map(async (receipt) => {
      const attachments = await Promise.all(
        receipt.attachments.map((attachment) => embedAttachmentForBackup(attachment))
      );

      return {
        ...receipt,
        attachments
      } satisfies PortableBackupReceipt;
    })
  );

  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    portable: true,
    receipts,
    categories: input.categories,
    settings: input.settings,
    subscription: input.subscription
  } satisfies PortableBackupSnapshot;
}

export async function materializeImportedBackup(parsed: unknown) {
  if (!isRecord(parsed) || !Array.isArray(parsed.receipts)) {
    throw new Error("This file does not contain a valid receipt export.");
  }

  const normalizedReceipts = parsed.receipts
    .map(normalizeReceipt)
    .filter((receipt): receipt is NonNullable<ReturnType<typeof normalizeReceipt>> => receipt !== null);
  if (normalizedReceipts.length === 0) {
    throw new Error("This backup does not contain any compatible receipts.");
  }

  const restoredReceipts: Receipt[] = [];
  let restoredEmbeddedAttachments = false;
  let usedLegacyAttachmentPaths = false;

  for (const receipt of normalizedReceipts) {
    const nextAttachments: AttachmentItem[] = [];
    for (const attachment of receipt.attachments) {
      if (isRecord(attachment) && typeof attachment.base64 === "string") {
        nextAttachments.push(
          await restoreAttachmentFromBackup({
            id: typeof attachment.id === "string" ? attachment.id : "attachment-imported",
            name: typeof attachment.name === "string" ? attachment.name : "Attachment",
            mimeType: typeof attachment.mimeType === "string" ? attachment.mimeType : undefined,
            size: typeof attachment.size === "number" ? attachment.size : undefined,
            extension:
              typeof attachment.extension === "string" ? attachment.extension : "bin",
            kind:
              attachment.kind === "image" ||
              attachment.kind === "pdf" ||
              attachment.kind === "document" ||
              attachment.kind === "spreadsheet" ||
              attachment.kind === "file"
                ? attachment.kind
                : "file",
            base64: attachment.base64
          })
        );
        restoredEmbeddedAttachments = true;
        continue;
      }

      nextAttachments.push(attachment as AttachmentItem);
      usedLegacyAttachmentPaths = true;
    }

    restoredReceipts.push({
      ...receipt,
      attachments: nextAttachments
    });
  }

  return {
    receipts: restoredReceipts,
    categories: extractCategories(parsed.categories),
    settings: extractSettings(parsed.settings),
    subscription: extractSubscription(parsed.subscription),
    portable: parsed.portable === true || parsed.version === 2,
    usedLegacyAttachmentPaths,
    restoredEmbeddedAttachments
  };
}
