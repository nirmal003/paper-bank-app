import languageData from "../../assets/languages.json";

type Dictionary = Record<string, Record<string, string>>;

const dictionaries = languageData as Dictionary;

export function getDictionary(languageCode: string) {
  return dictionaries[languageCode] ?? dictionaries.en ?? {};
}

export function translate(languageCode: string, key: string, params?: Record<string, string>) {
  const dictionary = getDictionary(languageCode);
  const fallback = dictionaries.en ?? {};

  let text = dictionary[key] ?? fallback[key] ?? key;
  if (params) {
    Object.entries(params).forEach(([paramKey, paramValue]) => {
      text = text.replaceAll(`{${paramKey}}`, paramValue);
    });
  }

  return text;
}
