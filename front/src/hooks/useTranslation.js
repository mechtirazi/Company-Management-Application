// Simple translation hook
import { useState } from "react";
import translations from "../utils/translations";

export function useTranslation() {
  const [locale] = useState("en"); // Default to English

  const t = (key) => {
    return translations[locale]?.[key] || key;
  };

  return { t };
}
