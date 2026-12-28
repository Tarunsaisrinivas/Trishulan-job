import { lightTheme } from "./light";
import { darkTheme } from "./dark";

export { lightTheme, darkTheme };

export type ThemeMode = "light" | "dark";
export type ThemePreference = "light" | "dark" | "system";

export type AppTheme = typeof lightTheme;
