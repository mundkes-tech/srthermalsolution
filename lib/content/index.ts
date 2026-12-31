import { en, type Content } from "./en";

/** Only finished languages belong here. Show a language switcher once there are two or more. */
export const languages: Record<string, { label: string; content: Content }> = {
  en: { label: "English", content: en },
};

export const defaultLanguage = "en";
export const t: Content = languages[defaultLanguage].content;
export * from "./company";
