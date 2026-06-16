/**
 * Theme Provider — CSS Variables based theme context
 *
 * No CSS-in-JS — pure CSS custom properties for theme switching.
 */

'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface ThemeProviderProps {
  children: React.ReactNode;
  /** Initial theme (default: 'light') */
  defaultTheme?: 'light' | 'dark';
  /** Whether to persist theme to localStorage */
  persist?: boolean;
}

interface ThemeContextValue {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({
  children,
  defaultTheme = 'light',
  persist = true,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    if (persist && typeof window !== 'undefined') {
      const saved = localStorage.getItem('eden-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return defaultTheme;
  });

  const setTheme = useCallback(
    (newTheme: 'light' | 'dark') => {
      setThemeState(newTheme);
      if (persist && typeof window !== 'undefined') {
        localStorage.setItem('eden-theme', newTheme);
      }
    },
    [persist],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-eden-theme', theme);
    // Also set class on body for any component-level styling
    document.body.classList.toggle('eden-dark', theme === 'dark');
    document.body.classList.toggle('eden-light', theme === 'light');
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  return useContext(ThemeContext);
}
