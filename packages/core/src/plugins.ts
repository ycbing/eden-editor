/**
 * Plugin system for Eden Editor
 */

import type { LexicalEditor } from 'lexical';

export interface PluginContext {
  editor: LexicalEditor;
}

export interface EdenPlugin {
  name: string;
  init?: (ctx: PluginContext) => void;
  destroy?: () => void;
}

const plugins = new Map<string, EdenPlugin>();

/**
 * Register a plugin with the editor
 */
export function registerPlugin(plugin: EdenPlugin): void {
  if (plugins.has(plugin.name)) {
    console.warn(`Eden Editor: plugin "${plugin.name}" is already registered`);
    return;
  }
  plugins.set(plugin.name, plugin);
}

/**
 * Get a registered plugin by name
 */
export function getPlugin(name: string): EdenPlugin | undefined {
  return plugins.get(name);
}

/**
 * Unregister a plugin
 */
export function unregisterPlugin(name: string): void {
  const plugin = plugins.get(name);
  if (plugin) {
    plugin.destroy?.();
    plugins.delete(name);
  }
}
