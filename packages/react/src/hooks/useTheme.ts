/**
 * useTheme — theme management hook
 */

import { useCallback, useState } from 'react';

export type ThemeType = 'light' | 'dark' | string;

export function useTheme(initialTheme: ThemeType = 'light') {
  const [theme, setThemeState] = useState<ThemeType>(initialTheme);

  const setTheme = useCallback((newTheme: ThemeType) => {
    setThemeState(newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme };
}
