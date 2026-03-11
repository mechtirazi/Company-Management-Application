import { createContext, useContext, useState, useEffect } from "react";

const DEFAULT_SETTINGS = {
  theme: "light",
  language: "en",
  emailNotif: true,
};

const SettingsContext = createContext();

export function useSettings() {
  return useContext(SettingsContext);
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("userSettings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          theme: parsed.theme || DEFAULT_SETTINGS.theme,
          language: parsed.language || DEFAULT_SETTINGS.language,
          emailNotif:
            typeof parsed.emailNotif === "boolean"
              ? parsed.emailNotif
              : DEFAULT_SETTINGS.emailNotif,
        };
      } catch {
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    // Apply attributes to both <html> (documentElement) and <body> so CSS targeting either works
    const root = document.documentElement;
    const body = document.body;
    const dir = settings.language === "ar" ? "rtl" : "ltr";

    root.setAttribute("data-theme", settings.theme);
    body.setAttribute("data-theme", settings.theme);

    root.dir = dir;
    body.dir = dir;

    root.lang = settings.language;
    body.lang = settings.language;

    localStorage.setItem("userSettings", JSON.stringify(settings));

    return () => {
      // cleanup on unmount
      root.removeAttribute("data-theme");
      body.removeAttribute("data-theme");

      root.dir = "ltr";
      body.dir = "ltr";

      root.lang = "en";
      body.lang = "en";
    };
  }, [settings]);

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
