import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system/legacy";

export async function readBundledMarkdown(assetModuleId: number) {
  const asset = Asset.fromModule(assetModuleId);
  await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  return FileSystem.readAsStringAsync(uri);
}
