import { Platform } from "react-native";

import { isExpoGo } from "../constants/ads";
import { Receipt } from "../types/receipt";
import { formatDate } from "../utils/date";
import { translate } from "../utils/i18n";

export type NotificationPermissionState = "unknown" | "granted" | "denied";

type NotificationsModule = typeof import("expo-notifications");

const BILL_CHANNEL_ID = "bill_reminders";
const WARRANTY_CHANNEL_ID = "warranty_reminders";
const MANAGED_SOURCE = "receipt-box-reminder";

let configuredLanguageCode: string | null = null;
let notificationsModule: NotificationsModule | null | undefined;

function getNotificationsModule() {
  if (notificationsModule !== undefined) {
    return notificationsModule;
  }

  if (isExpoGo) {
    notificationsModule = null;
    return notificationsModule;
  }

  notificationsModule = require("expo-notifications") as NotificationsModule;

  notificationsModule.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false
    })
  });

  return notificationsModule;
}

function atLocalTime(day: Date, hour: number) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0, 0, 0);
}

function subtractMonths(date: Date, months: number) {
  const totalMonths = date.getFullYear() * 12 + date.getMonth() - months;
  const year = Math.floor(totalMonths / 12);
  const month = totalMonths % 12;
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
  const day = Math.min(date.getDate(), lastDayOfMonth);
  return new Date(year, month, day);
}

function getPermissionState(
  status: Awaited<ReturnType<NotificationsModule["getPermissionsAsync"]>>
): NotificationPermissionState {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return "unknown";
  }

  if (
    status.granted ||
    status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return "granted";
  }

  if (status.status === Notifications.PermissionStatus.DENIED) {
    return "denied";
  }

  return "unknown";
}

async function ensureNotificationChannels(languageCode: string) {
  const Notifications = getNotificationsModule();
  if (!Notifications || Platform.OS !== "android" || configuredLanguageCode === languageCode) {
    return;
  }

  await Notifications.setNotificationChannelAsync(BILL_CHANNEL_ID, {
    name: translate(languageCode, "notifBillChannelName"),
    description: translate(languageCode, "notifBillChannelDescription"),
    importance: Notifications.AndroidImportance.HIGH,
    sound: "default"
  });

  await Notifications.setNotificationChannelAsync(WARRANTY_CHANNEL_ID, {
    name: translate(languageCode, "notifWarrantyChannelName"),
    description: translate(languageCode, "notifWarrantyChannelDescription"),
    importance: Notifications.AndroidImportance.HIGH,
    sound: "default"
  });

  configuredLanguageCode = languageCode;
}

function formatTimeLeft(languageCode: string, value: number, unit: "day" | "month") {
  const unitLabel =
    value === 1
      ? translate(languageCode, unit)
      : translate(languageCode, `${unit}s`);
  return `${value} ${unitLabel}`;
}

function buildWarrantyRequests(receipt: Receipt, languageCode: string, isPro: boolean) {
  if (receipt.type !== "warranty" || !receipt.warrantyExpiryDate) return [];

  const expiry = new Date(receipt.warrantyExpiryDate);
  const expiryDay = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  const expiryDateText = formatDate(receipt.warrantyExpiryDate, languageCode);
  const notifications = [
    {
      id: `${receipt.id}-warranty-2d`,
      channelId: WARRANTY_CHANNEL_ID,
      date: atLocalTime(new Date(expiryDay.getTime() - 2 * 24 * 60 * 60 * 1000), 10),
      title: translate(languageCode, "notifWarrantyExpiresSoonTitle"),
      body: translate(languageCode, "notifWarrantyExpiresSoonBody", {
        title: receipt.title,
        date: expiryDateText,
        timeLeft: formatTimeLeft(languageCode, 2, "day")
      })
    }
  ];

  if (isPro) {
    notifications.unshift(
      {
        id: `${receipt.id}-warranty-1m`,
        channelId: WARRANTY_CHANNEL_ID,
        date: atLocalTime(subtractMonths(expiryDay, 1), 10),
        title: translate(languageCode, "notifWarrantyExpiresSoonTitle"),
        body: translate(languageCode, "notifWarrantyExpiresSoonBody", {
          title: receipt.title,
          date: expiryDateText,
          timeLeft: formatTimeLeft(languageCode, 1, "month")
        })
      },
      {
        id: `${receipt.id}-warranty-2m`,
        channelId: WARRANTY_CHANNEL_ID,
        date: atLocalTime(subtractMonths(expiryDay, 2), 10),
        title: translate(languageCode, "notifWarrantyExpiresSoonTitle"),
        body: translate(languageCode, "notifWarrantyExpiresSoonBody", {
          title: receipt.title,
          date: expiryDateText,
          timeLeft: formatTimeLeft(languageCode, 2, "month")
        })
      }
    );
  }

  return notifications;
}

function buildBillRequests(receipt: Receipt, languageCode: string, isPro: boolean) {
  if (receipt.type !== "bill" || !receipt.billDueDate) return [];

  const due = new Date(receipt.billDueDate);
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const dueDateText = formatDate(receipt.billDueDate, languageCode);
  const notifications = [
    {
      id: `${receipt.id}-bill-1d`,
      channelId: BILL_CHANNEL_ID,
      date: atLocalTime(new Date(dueDay.getTime() - 1 * 24 * 60 * 60 * 1000), 9),
      title: translate(languageCode, "notifBillDueTomorrowTitle"),
      body: translate(languageCode, "notifBillDueTomorrowBody", {
        title: receipt.title,
        date: dueDateText
      })
    }
  ];

  if (isPro) {
    notifications.unshift({
      id: `${receipt.id}-bill-7d`,
      channelId: BILL_CHANNEL_ID,
      date: atLocalTime(new Date(dueDay.getTime() - 7 * 24 * 60 * 60 * 1000), 9),
      title: translate(languageCode, "notifBillDueSoonTitle"),
      body: translate(languageCode, "notifBillDueSoonBody", {
        title: receipt.title,
        date: dueDateText,
        timeLeft: formatTimeLeft(languageCode, 7, "day")
      })
    });
  }

  return notifications;
}

async function cancelManagedNotifications() {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return;
  }

  const pending = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    pending
      .filter(
        (notification) =>
          notification.content.data?.source === MANAGED_SOURCE
      )
      .map((notification) =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier)
      )
  );
}

export async function refreshNotificationPermissionStatus() {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return "unknown";
  }

  const status = await Notifications.getPermissionsAsync();
  return getPermissionState(status);
}

export async function requestNotificationPermission() {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return "unknown";
  }

  const status = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: true,
      allowProvisional: true
    }
  });

  return getPermissionState(status);
}

export async function syncManagedReceiptReminders(input: {
  receipts: Receipt[];
  remindersEnabled: boolean;
  languageCode: string;
  isPro: boolean;
  permissionStatus: NotificationPermissionState;
}) {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return { scheduledCount: 0, unsupportedInExpoGo: true };
  }

  await ensureNotificationChannels(input.languageCode);
  await cancelManagedNotifications();

  if (!input.remindersEnabled || input.permissionStatus !== "granted") {
    return { scheduledCount: 0, unsupportedInExpoGo: false };
  }

  let scheduledCount = 0;
  const now = Date.now();

  for (const receipt of input.receipts) {
    const requests = [
      ...buildWarrantyRequests(receipt, input.languageCode, input.isPro),
      ...buildBillRequests(receipt, input.languageCode, input.isPro)
    ];

    for (const request of requests) {
      if (request.date.getTime() <= now) continue;

      await Notifications.scheduleNotificationAsync({
        identifier: request.id,
        content: {
          title: request.title,
          body: request.body,
          sound: "default",
          data: {
            source: MANAGED_SOURCE,
            receiptId: receipt.id,
            receiptType: receipt.type
          }
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: request.date,
          channelId: request.channelId
        }
      });

      scheduledCount += 1;
    }
  }

  return { scheduledCount, unsupportedInExpoGo: false };
}
