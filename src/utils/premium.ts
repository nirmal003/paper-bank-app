import { APP_LIMITS } from "../constants/appConfig";
import { ReceiptType } from "../types/receipt";

export type PremiumFeature =
  | "unlimitedRecords"
  | "multipleAttachments"
  | "smartReminders"
  | "cloudBackup";

export function hasPremiumFeature(feature: PremiumFeature, isPro: boolean) {
  switch (feature) {
    case "unlimitedRecords":
    case "multipleAttachments":
    case "smartReminders":
    case "cloudBackup":
      return isPro;
    default:
      return false;
  }
}

export function getAttachmentLimit(receiptType: ReceiptType, isPro: boolean) {
  return isPro ? APP_LIMITS[receiptType].proFiles : APP_LIMITS[receiptType].freeFiles;
}

export function getRecordLimit(receiptType: ReceiptType, isPro: boolean) {
  return isPro ? Number.POSITIVE_INFINITY : APP_LIMITS[receiptType].freeItems;
}

export function getReminderSummary(receiptType: ReceiptType, isPro: boolean) {
  if (receiptType === "warranty") {
    return isPro
      ? "Pro schedules alerts 2 months, 1 month, and 2 days before expiry."
      : "Free schedules one essential alert 2 days before expiry.";
  }

  if (receiptType === "bill") {
    return isPro
      ? "Pro schedules alerts 7 days and 1 day before the due date."
      : "Free schedules one essential alert 1 day before the due date.";
  }

  return "Document expiry is tracked inside the archive, but document push reminders are not scheduled yet.";
}

export function getPremiumHighlights() {
  return [
    "Unlimited receipts, bills, and documents",
    "Multiple attachments per record",
    "Smart reminders with earlier heads-up",
    "Google Drive backup-ready architecture"
  ];
}

export function getCloudBackupDescription(isPro: boolean) {
  return isPro
    ? "Google Drive sync is the next native integration on top of the portable backup engine."
    : "Google Drive backup is reserved for Pro and will sit on top of the portable backup engine.";
}
