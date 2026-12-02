/** The colour looks. Each look (day / night) has three palettes; the first one is the app's original colours. */
export const LIGHT_PALETTES = ['mist', 'sand', 'sage'] as const;
export const DARK_PALETTES = ['slate', 'graphite', 'charcoal'] as const;

export type LightPalette = (typeof LIGHT_PALETTES)[number];
export type DarkPalette = (typeof DARK_PALETTES)[number];
export type ThemePreference = 'system' | 'light' | 'dark';
export type Look = 'light' | 'dark';

export interface Palettes {
  light: LightPalette;
  dark: DarkPalette;
}

export const DEFAULT_PALETTES: Palettes = { light: 'mist', dark: 'slate' };

export interface PaletteInfo {
  /** i18n key of the name, under "theme.palettes". */
  name: string;
  /** Page background, card, accent dot (for the little preview) and the colour of the phone's bar. */
  bg: string;
  card: string;
  accent: string;
}

const LIGHT_ACCENT = '#14746f';
const DARK_ACCENT = '#4db6ac';

export const PALETTE_INFO: Record<LightPalette | DarkPalette, PaletteInfo> = {
  mist: { name: 'mist', bg: '#f2f4f5', card: '#ffffff', accent: LIGHT_ACCENT },
  sand: { name: 'sand', bg: '#ece2d0', card: '#f6efe2', accent: LIGHT_ACCENT },
  sage: { name: 'sage', bg: '#cfdacf', card: '#edf2ec', accent: LIGHT_ACCENT },
  slate: { name: 'slate', bg: '#101416', card: '#181e21', accent: DARK_ACCENT },
  graphite: {
    name: 'graphite',
    bg: '#121417',
    card: '#1b1e23',
    accent: DARK_ACCENT,
  },
  charcoal: {
    name: 'charcoal',
    bg: '#1a1714',
    card: '#2a231d',
    accent: DARK_ACCENT,
  },
};

export const parseThemePreference = (value: unknown): ThemePreference =>
  value === 'light' || value === 'dark' || value === 'system' ? value : 'system';

export const parseLightPalette = (value: unknown): LightPalette =>
  (LIGHT_PALETTES as readonly unknown[]).includes(value) ? (value as LightPalette) : DEFAULT_PALETTES.light;

export const parseDarkPalette = (value: unknown): DarkPalette =>
  (DARK_PALETTES as readonly unknown[]).includes(value) ? (value as DarkPalette) : DEFAULT_PALETTES.dark;

/** Which look and palette are on screen: "system" follows the phone. */
export function resolveTheme(
  mode: ThemePreference,
  systemIsDark: boolean,
  palettes: Palettes,
): { look: Look; palette: LightPalette | DarkPalette } {
  const look: Look = mode === 'system' ? (systemIsDark ? 'dark' : 'light') : mode;
  return { look, palette: look === 'dark' ? palettes.dark : palettes.light };
}
