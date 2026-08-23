import { APP_LIMITS } from "../constants/appConfig";
import { HomeTab, Receipt, ReceiptType } from "../types/receipt";
import { daysUntil, formatCurrency, formatDate, isExpired, isWithinDays } from "./date";

export type HomeFilter =
  | "All"
  | "In Warranty"
  | "Warranty Expiring Soon"
  | "Warranty Expired"
  | "This Week"
  | "This Month"
  | "Last Month"
  | "Older"
  | "Valid"
  | "Expiring Soon"
  | "Expired";

export function getReceiptLimit(type: ReceiptType) {
  return APP_LIMITS[type].freeItems;
}

export function getReceiptStatus(receipt: Receipt) {
  if (receipt.type === "warranty") {
    if (isExpired(receipt.warrantyExpiryDate)) return "Warranty Expired";
    if (isWithinDays(receipt.warrantyExpiryDate, 30)) return "Warranty Expiring Soon";
    return "In Warranty";
  }

  if (receipt.type === "docs") {
    if (receipt.documentExpiryDate && isExpired(receipt.documentExpiryDate)) return "Expired";
    if (receipt.documentExpiryDate && isWithinDays(receipt.documentExpiryDate, 30)) {
      return "Expiring Soon";
    }
    return "Valid";
  }

  return "Active";
}

export function getReceiptSubtitle(receipt: Receipt, language: string) {
  if (receipt.type === "warranty") {
    return `Expires ${formatDate(receipt.warrantyExpiryDate, language)}`;
  }
  if (receipt.type === "bill") {
    return `Due ${formatDate(receipt.billDueDate, language)}`;
  }
  return receipt.documentExpiryDate
    ? `Valid until ${formatDate(receipt.documentExpiryDate, language)}`
    : `Added ${formatDate(receipt.createdAt, language)}`;
}

export function getReceiptAmountLabel(receipt: Receipt) {
  return formatCurrency(receipt.amount, receipt.currencyCode);
}

export function sortReceipts(receipts: Receipt[]) {
  return [...receipts].sort(
    (left, right) =>
      new Date(right.purchaseDate).getTime() - new Date(left.purchaseDate).getTime()
  );
}

export function filterReceipts(
  receipts: Receipt[],
  tab: HomeTab,
  activeFilter: HomeFilter,
  searchQuery: string,
  selectedCategory: string
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - (startOfToday.getDay() + 6) % 7);

  return sortReceipts(receipts).filter((receipt) => {
    if (receipt.type !== tab) return false;

    if (selectedCategory !== "All" && receipt.category !== selectedCategory) {
      return false;
    }

    if (normalizedQuery) {
      const haystack = `${receipt.title} ${receipt.description ?? ""}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }

    if (tab === "warranty") {
      const status = getReceiptStatus(receipt);
      if (activeFilter !== "All" && status !== activeFilter) return false;
    }

    if (tab === "bill" && activeFilter !== "All") {
      const purchaseDate = new Date(receipt.purchaseDate);
      if (activeFilter === "This Week" && purchaseDate < startOfWeek) return false;
      if (activeFilter === "This Month" && purchaseDate < startOfMonth) return false;
      if (
        activeFilter === "Last Month" &&
        (purchaseDate < startOfLastMonth || purchaseDate > endOfLastMonth)
      ) {
        return false;
      }
      if (activeFilter === "Older" && purchaseDate >= startOfLastMonth) return false;
    }

    if (tab === "docs" && activeFilter !== "All") {
      const status = getReceiptStatus(receipt);
      if (status !== activeFilter) return false;
    }

    return true;
  });
}

export function getFilterOptions(tab: HomeTab): HomeFilter[] {
  if (tab === "warranty") {
    return ["All", "In Warranty", "Warranty Expiring Soon", "Warranty Expired"];
  }
  if (tab === "bill") {
    return ["All", "This Week", "This Month", "Last Month", "Older"];
  }
  return ["All", "Valid", "Expiring Soon", "Expired"];
}

export function getTimeLeftLabel(value?: string | null) {
  const remaining = daysUntil(value);
  if (remaining === null) return null;
  if (remaining < 0) return `${Math.abs(remaining)}d ago`;
  if (remaining === 0) return "Today";
  if (remaining === 1) return "1 day left";
  return `${remaining} days left`;
}
