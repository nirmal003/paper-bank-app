import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";

import { EmbeddedAttachment } from "../types/backup";
import { AttachmentItem, AttachmentKind } from "../types/receipt";
import { createId } from "./id";

const RECEIPTS_DIRECTORY = `${FileSystem.documentDirectory}receipts`;

function getExtension(nameOrUri: string) {
  const cleaned = nameOrUri.split("?")[0];
  const parts = cleaned.split(".");
  return (parts.length > 1 ? parts[parts.length - 1] : "bin").toLowerCase();
}

function inferAttachmentKind(mimeType: string | undefined, extension: string): AttachmentKind {
  if ((mimeType ?? "").startsWith("image/")) return "image";
  if (extension === "pdf") return "pdf";
  if (["doc", "docx", "rtf", "txt"].includes(extension)) return "document";
  if (["xls", "xlsx", "csv"].includes(extension)) return "spreadsheet";
  if (["jpg", "jpeg", "png", "heic", "webp"].includes(extension)) return "image";
  return "file";
}

function getFileNameFromPath(value: string) {
  const cleaned = value.split("?")[0];
  const slashIndex = Math.max(cleaned.lastIndexOf("/"), cleaned.lastIndexOf("\\"));
  return slashIndex >= 0 ? cleaned.slice(slashIndex + 1) : cleaned;
}

async function ensureReceiptsDirectory() {
  const info = await FileSystem.getInfoAsync(RECEIPTS_DIRECTORY);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(RECEIPTS_DIRECTORY, { intermediates: true });
  }
}

function createAttachmentReference(input: {
  id?: string;
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
  extension: string;
  kind?: AttachmentKind;
}) {
  return {
    id: input.id ?? createId("attachment"),
    uri: input.uri,
    name: input.name,
    mimeType: input.mimeType,
    size: input.size,
    extension: input.extension,
    kind: input.kind ?? inferAttachmentKind(input.mimeType, input.extension)
  } satisfies AttachmentItem;
}

async function persistAsset(input: {
  uri: string;
  name?: string | null;
  mimeType?: string | null;
  size?: number | null;
}) {
  await ensureReceiptsDirectory();
  const extension = getExtension(input.name ?? input.uri);
  const fileName = `${createId("file")}.${extension}`;
  const destination = `${RECEIPTS_DIRECTORY}/${fileName}`;
  await FileSystem.copyAsync({ from: input.uri, to: destination });
  return createAttachmentReference({
    uri: destination,
    name: input.name ?? fileName,
    mimeType: input.mimeType ?? undefined,
    size: input.size ?? undefined,
    extension,
    kind: inferAttachmentKind(input.mimeType ?? undefined, extension)
  });
}

export async function pickDocumentAttachments() {
  const result = await DocumentPicker.getDocumentAsync({
    multiple: true,
    copyToCacheDirectory: true,
    type: ["image/*", "application/pdf", "application/msword", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"]
  });

  if (result.canceled) return [];

  const persisted = [];
  for (const asset of result.assets) {
    persisted.push(
      await persistAsset({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        size: asset.size
      })
    );
  }
  return persisted;
}

export async function pickImageAttachments() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    selectionLimit: 0,
    quality: 0.9
  });

  if (result.canceled) return [];

  const persisted = [];
  for (const asset of result.assets) {
    persisted.push(
      await persistAsset({
        uri: asset.uri,
        name: asset.fileName,
        mimeType: asset.mimeType,
        size: asset.fileSize
      })
    );
  }
  return persisted;
}

export async function capturePhotoAttachment() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error("Camera permission not granted");
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ["images"],
    quality: 0.85
  });

  if (result.canceled) return [];

  return Promise.all(
    result.assets.map((asset) =>
      persistAsset({
        uri: asset.uri,
        name: asset.fileName,
        mimeType: asset.mimeType,
        size: asset.fileSize
      })
    )
  );
}

export async function removeStoredAttachment(attachment: AttachmentItem) {
  try {
    await FileSystem.deleteAsync(attachment.uri, { idempotent: true });
  } catch {
    // Ignore local cleanup failures.
  }
}

export async function shareStoredAttachment(attachment: AttachmentItem) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing is unavailable on this device");
  }
  await Sharing.shareAsync(attachment.uri);
}

export async function writeJsonExport(fileName: string, data: string) {
  const exportUri = `${FileSystem.cacheDirectory}${fileName}`;
  await FileSystem.writeAsStringAsync(exportUri, data, {
    encoding: FileSystem.EncodingType.UTF8
  });
  return exportUri;
}

export async function readJsonFile(uri: string) {
  return FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.UTF8
  });
}

export function createAttachmentReferenceFromUri(uri: string, id?: string) {
  const name = getFileNameFromPath(uri);
  const extension = getExtension(name);

  return createAttachmentReference({
    id,
    uri,
    name,
    extension,
    kind: inferAttachmentKind(undefined, extension)
  });
}

export async function embedAttachmentForBackup(attachment: AttachmentItem) {
  const base64 = await FileSystem.readAsStringAsync(attachment.uri, {
    encoding: FileSystem.EncodingType.Base64
  });

  return {
    id: attachment.id,
    name: attachment.name,
    mimeType: attachment.mimeType,
    size: attachment.size,
    extension: attachment.extension,
    kind: attachment.kind,
    base64
  } satisfies EmbeddedAttachment;
}

export async function restoreAttachmentFromBackup(attachment: EmbeddedAttachment) {
  await ensureReceiptsDirectory();

  const fileName = `${createId("file")}.${attachment.extension}`;
  const destination = `${RECEIPTS_DIRECTORY}/${fileName}`;

  await FileSystem.writeAsStringAsync(destination, attachment.base64, {
    encoding: FileSystem.EncodingType.Base64
  });

  return createAttachmentReference({
    id: attachment.id,
    uri: destination,
    name: attachment.name,
    mimeType: attachment.mimeType,
    size: attachment.size,
    extension: attachment.extension,
    kind: attachment.kind
  });
}
