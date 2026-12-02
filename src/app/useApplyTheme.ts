import { useEffect } from 'react';
import { PALETTE_INFO, resolveTheme } from '@/core/settings/palettes';
import { useSettings } from '@/core/settings/store';

/** Resolves "system" to day/night, sets look and palette on <html>, and follows the phone live. */
export function useApplyTheme() {
  const theme = useSettings((s) => s.theme);
  const lightPalette = useSettings((s) => s.lightPalette);
  const darkPalette = useSettings((s) => s.darkPalette);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const { look, palette } = resolveTheme(theme, query.matches, { light: lightPalette, dark: darkPalette });
      const root = document.documentElement;
      root.dataset.theme = look;
      root.dataset.palette = palette;
      root.style.colorScheme = look;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PALETTE_INFO[palette].bg);
    };
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [theme, lightPalette, darkPalette]);
}
