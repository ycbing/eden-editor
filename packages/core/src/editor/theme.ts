/**
 * Theme system — applies CSS class based on theme name
 */

import type { EditorTheme } from '../types';

export function applyTheme(rootElement: HTMLElement, theme: EditorTheme): void {
  rootElement.setAttribute('data-theme', theme);
  // Remove previous theme classes
  rootElement.classList.remove('eden-theme-light', 'eden-theme-dark', 'eden-theme-auto');
  rootElement.classList.add(`eden-theme-${theme}`);
}
