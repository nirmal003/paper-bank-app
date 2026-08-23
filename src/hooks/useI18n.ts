import { SUPPORTED_LANGUAGES } from "../constants/languages";
import { useSettingsStore } from "../stores/useSettingsStore";
import { getDictionary, translate } from "../utils/i18n";

export function useI18n() {
  const languageCode = useSettingsStore((state) => state.languageCode);
  const dictionary = getDictionary(languageCode);

  const t = (key: string, params?: Record<string, string>) => {
    return translate(languageCode, key, params);
  };

  return {
    t,
    languageCode,
    supportedLanguages: SUPPORTED_LANGUAGES
  };
}
