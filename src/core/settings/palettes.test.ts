import { describe, expect, it } from 'vitest';
import {
  DARK_PALETTES,
  DEFAULT_PALETTES,
  LIGHT_PALETTES,
  PALETTE_INFO,
  parseDarkPalette,
  parseLightPalette,
  parseThemePreference,
  resolveTheme,
} from './palettes';
import { mergeSettings } from './store';

describe('palettes', () => {
  it('the defaults are the first option of each look (the original colours)', () => {
    expect(DEFAULT_PALETTES).toEqual({
      light: LIGHT_PALETTES[0],
      dark: DARK_PALETTES[0],
    });
    expect(DEFAULT_PALETTES).toEqual({ light: 'mist', dark: 'slate' });
  });

  it('every palette has a preview', () => {
    for (const p of [...LIGHT_PALETTES, ...DARK_PALETTES]) expect(PALETTE_INFO[p].bg).toMatch(/^#/);
  });

  it('unknown or missing values fall back to the defaults', () => {
    expect(parseLightPalette('sage')).toBe('sage');
    expect(parseLightPalette('graphite')).toBe('mist');
    expect(parseLightPalette(undefined)).toBe('mist');
    expect(parseDarkPalette('charcoal')).toBe('charcoal');
    expect(parseDarkPalette('sand')).toBe('slate');
    expect(parseDarkPalette(42)).toBe('slate');
    expect(parseThemePreference('night')).toBe('system');
    expect(parseThemePreference('dark')).toBe('dark');
  });
});

describe('resolveTheme', () => {
  const palettes = { light: 'sand', dark: 'graphite' } as const;
  it('Auto follows the phone', () => {
    expect(resolveTheme('system', true, palettes)).toEqual({
      look: 'dark',
      palette: 'graphite',
    });
    expect(resolveTheme('system', false, palettes)).toEqual({
      look: 'light',
      palette: 'sand',
    });
  });
  it('Day and Night ignore the phone and use their own palette', () => {
    expect(resolveTheme('light', true, palettes)).toEqual({
      look: 'light',
      palette: 'sand',
    });
    expect(resolveTheme('dark', false, palettes)).toEqual({
      look: 'dark',
      palette: 'graphite',
    });
  });
});

describe('saved settings', () => {
  const current = {
    theme: 'system',
    lightPalette: 'mist',
    darkPalette: 'slate',
    viewMode: 'list',
  } as const;
  it('a saved choice is kept', () => {
    expect(mergeSettings({ theme: 'dark', lightPalette: 'sage', darkPalette: 'charcoal' }, current)).toMatchObject({
      theme: 'dark',
      lightPalette: 'sage',
      darkPalette: 'charcoal',
      viewMode: 'list',
    });
  });
  it('settings saved before palettes existed get the defaults', () => {
    expect(mergeSettings({ theme: 'light', viewMode: 'grid' }, current)).toMatchObject({
      theme: 'light',
      lightPalette: 'mist',
      darkPalette: 'slate',
      viewMode: 'grid',
    });
  });
  it('garbage falls back', () => {
    expect(mergeSettings({ theme: 'x', lightPalette: 'nope', darkPalette: 7 }, current)).toMatchObject({
      theme: 'system',
      lightPalette: 'mist',
      darkPalette: 'slate',
    });
    expect(mergeSettings(null, current)).toMatchObject({
      theme: 'system',
      lightPalette: 'mist',
    });
  });
});
