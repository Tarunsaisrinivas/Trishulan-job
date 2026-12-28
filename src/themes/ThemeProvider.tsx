import React, {
  createContext,
  useContext,
  useState,
} from 'react';

import { useColorScheme } from 'react-native';

import {
  lightTheme,
  darkTheme,
  type ThemePreference,
  type AppTheme,
} from './index';

interface ThemeContextType {
  theme: AppTheme;
  preference: ThemePreference;
  setPreference: (mode: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const systemScheme = useColorScheme();

  const [preference, setPreference] =
    useState<ThemePreference>('light');

  const activeMode =
    preference === 'system'
      ? systemScheme ?? 'light'
      : preference;

  const theme =
    (activeMode === 'dark' ? darkTheme : lightTheme) as AppTheme;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        preference,
        setPreference,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useAppTheme must be used inside ThemeProvider'
    );
  }

  return context;
}