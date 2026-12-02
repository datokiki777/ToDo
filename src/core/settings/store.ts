import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_LANGUAGE, type Language } from '@/core/i18n/languages';
import type { SortBy } from '@/features/notes/selectors';
import {
  DEFAULT_PALETTES,
  parseDarkPalette,
  parseLightPalette,
  parseThemePreference,
  type DarkPalette,
  type LightPalette,
  type ThemePreference,
} from './palettes';

export type { ThemePreference } from './palettes';
export type ViewMode = 'list' | 'grid';

const SORTS: SortBy[] = ['modified', 'created', 'color'];

/**
 * Settings saved by an older version are brought up to date. Before, the sort was "date", which
 * ordered by when a note was last changed: that is now called "modified".
 */
export function migrateSettings(persisted: unknown, _version: number): Record<string, unknown> {
  const state =
    typeof persisted === 'object' && persisted !== null ? { ...(persisted as Record<string, unknown>) } : {};
  const sort = state.sortBy === 'date' ? 'modified' : state.sortBy;
  state.sortBy = SORTS.includes(sort as SortBy) ? sort : 'modified';
  return state;
}

/** Saved settings are read back carefully: an unknown theme or palette falls back to the default. */
export function mergeSettings<
  T extends {
    theme: ThemePreference;
    lightPalette: LightPalette;
    darkPalette: DarkPalette;
  },
>(persisted: unknown, current: T): T {
  const saved = typeof persisted === 'object' && persisted !== null ? (persisted as Record<string, unknown>) : {};
  return {
    ...current,
    ...saved,
    theme: parseThemePreference(saved.theme),
    lightPalette: parseLightPalette(saved.lightPalette),
    darkPalette: parseDarkPalette(saved.darkPalette),
  };
}

interface SettingsState {
  language: Language;
  theme: ThemePreference;
  /** The palette used by the day look, and the one used by the night look. This device only. */
  lightPalette: LightPalette;
  darkPalette: DarkPalette;
  viewMode: ViewMode;
  sortBy: SortBy;
  /** Cards show only the title (no first line), so they are lower and more fit on the screen. */
  compactCards: boolean;
  setLanguage: (language: Language) => void;
  setTheme: (theme: ThemePreference) => void;
  setLightPalette: (palette: LightPalette) => void;
  setDarkPalette: (palette: DarkPalette) => void;
  setViewMode: (viewMode: ViewMode) => void;
  setSortBy: (sortBy: SortBy) => void;
  setCompactCards: (compactCards: boolean) => void;
}

/** Small preferences only. Notes themselves live in IndexedDB, never here. */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      theme: 'system',
      lightPalette: DEFAULT_PALETTES.light,
      darkPalette: DEFAULT_PALETTES.dark,
      viewMode: 'list',
      sortBy: 'modified',
      compactCards: false,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setLightPalette: (lightPalette) => set({ lightPalette: parseLightPalette(lightPalette) }),
      setDarkPalette: (darkPalette) => set({ darkPalette: parseDarkPalette(darkPalette) }),
      setViewMode: (viewMode) => set({ viewMode }),
      setSortBy: (sortBy) => set({ sortBy }),
      setCompactCards: (compactCards) => set({ compactCards }),
    }),
    {
      name: 'todo.settings',
      version: 1,
      migrate: migrateSettings as never,
      merge: mergeSettings as never,
      partialize: ({ language, theme, lightPalette, darkPalette, viewMode, sortBy, compactCards }) => ({
        language,
        theme,
        lightPalette,
        darkPalette,
        viewMode,
        sortBy,
        compactCards,
      }),
    },
  ),
);
