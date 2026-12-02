import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DARK_PALETTES,
  LIGHT_PALETTES,
  PALETTE_INFO,
  type DarkPalette,
  type LightPalette,
  type ThemePreference,
} from '@/core/settings/palettes';
import { useSettings } from '@/core/settings/store';
import { Segmented } from '@/core/ui/Segmented';
import { Sheet } from '@/core/ui/Sheet';
import styles from './ThemeSheet.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
}

/** Auto / Day / Night, and one colour palette for each look. A tap on a card applies it at once. */
export function ThemeSheet({ open, onClose }: Props) {
  const { t } = useTranslation();
  const theme = useSettings((s) => s.theme);
  const lightPalette = useSettings((s) => s.lightPalette);
  const darkPalette = useSettings((s) => s.darkPalette);
  const setTheme = useSettings((s) => s.setTheme);
  const setLightPalette = useSettings((s) => s.setLightPalette);
  const setDarkPalette = useSettings((s) => s.setDarkPalette);

  const modes: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: t('theme.auto') },
    { value: 'light', label: t('theme.day') },
    { value: 'dark', label: t('theme.night') },
  ];

  const card = <P extends LightPalette | DarkPalette>(palette: P, selected: boolean, pick: (p: P) => void) => {
    const info = PALETTE_INFO[palette];
    return (
      <button
        key={palette}
        type="button"
        role="radio"
        aria-checked={selected}
        data-palette-option={palette}
        className={`${styles.card} ${selected ? styles.on : ''}`}
        onClick={() => pick(palette)}
      >
        <span className={styles.preview} style={{ background: info.bg }} aria-hidden="true">
          <span className={styles.chip} style={{ background: info.card }}>
            <i className={styles.dot} style={{ background: info.accent }} />
          </span>
          {selected && (
            <span className={styles.tick}>
              <Check size={14} strokeWidth={3} />
            </span>
          )}
        </span>
        <span className={styles.name}>{t(`theme.palettes.${info.name}`)}</span>
      </button>
    );
  };

  return (
    <Sheet open={open} title={t('theme.title')} onClose={onClose}>
      <div className={styles.modes}>
        <Segmented label={t('theme.title')} value={theme} options={modes} onChange={setTheme} />
      </div>
      <p className={styles.hint}>{t('theme.hint')}</p>
      <div className={styles.columns}>
        <div role="radiogroup" aria-label={t('theme.day')} className={styles.column}>
          <h3 className={styles.heading}>☀️ {t('theme.day')}</h3>
          {LIGHT_PALETTES.map((p) => card(p, p === lightPalette, setLightPalette))}
        </div>
        <div role="radiogroup" aria-label={t('theme.night')} className={styles.column}>
          <h3 className={styles.heading}>🌙 {t('theme.night')}</h3>
          {DARK_PALETTES.map((p) => card(p, p === darkPalette, setDarkPalette))}
        </div>
      </div>
    </Sheet>
  );
}
