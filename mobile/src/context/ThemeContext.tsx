import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";
import * as Haptics from "expo-haptics";
import { DARK_COLORS, getTypography, LIGHT_COLORS, ThemeColors } from "../theme/tokens";

export type ThemeMode = "light" | "dark";
export type DisplayCurrency = "INR" | "USD";

const THEME_STORAGE_KEY = "brandio_theme_mode";
const CURRENCY_STORAGE_KEY = "brandio_currency";

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  typo: ReturnType<typeof getTypography>;
  currency: DisplayCurrency;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
  setCurrency: (currency: DisplayCurrency) => void;
  toggleCurrency: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "light",
  isDark: false,
  colors: LIGHT_COLORS,
  typo: getTypography(LIGHT_COLORS),
  currency: "INR",
  toggleTheme: () => {},
  setMode: () => {},
  setCurrency: () => {},
  toggleCurrency: () => {}
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [currency, setCurrencyState] = useState<DisplayCurrency>("INR");

  useEffect(() => {
    let active = true;
    Promise.all([
      SecureStore.getItemAsync(THEME_STORAGE_KEY).catch(() => null),
      SecureStore.getItemAsync(CURRENCY_STORAGE_KEY).catch(() => null)
    ]).then(([savedMode, savedCurrency]) => {
      if (!active) return;
      if (savedMode === "light" || savedMode === "dark") {
        setModeState(savedMode);
      }
      if (savedCurrency === "INR" || savedCurrency === "USD") {
        setCurrencyState(savedCurrency);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    SecureStore.setItemAsync(THEME_STORAGE_KEY, next).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setModeState((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      SecureStore.setItemAsync(THEME_STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const setCurrency = useCallback((next: DisplayCurrency) => {
    Haptics.selectionAsync().catch(() => {});
    setCurrencyState(next);
    SecureStore.setItemAsync(CURRENCY_STORAGE_KEY, next).catch(() => {});
  }, []);

  const toggleCurrency = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setCurrencyState((prev) => {
      const next: DisplayCurrency = prev === "INR" ? "USD" : "INR";
      SecureStore.setItemAsync(CURRENCY_STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const isDark = mode === "dark";
    const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
    return {
      mode,
      isDark,
      colors,
      typo: getTypography(colors),
      currency,
      toggleTheme,
      setMode,
      setCurrency,
      toggleCurrency
    };
  }, [mode, currency, toggleTheme, setMode, setCurrency, toggleCurrency]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
