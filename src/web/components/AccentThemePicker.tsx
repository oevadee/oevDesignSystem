'use client';

import { useId } from 'react';

import { accentThemeIds, accentThemes } from '../../tokens';
import { useTheme } from '../theme/ThemeProvider';

/** One swatch per colour theme, each showing its accent for the scheme on screen. */
export function AccentThemePicker() {
  const { accentTheme, setAccentTheme, scheme } = useTheme();
  const name = useId();
  return (
    <div className="oev-theme-picker">
      <div role="radiogroup" aria-label="Color" className="oev-swatches">
        {accentThemeIds.map((id) => {
          const { accent, onAccent } = accentThemes[id][scheme];
          return (
            <label key={id} className="oev-swatch" title={accentThemes[id].name}>
              <input
                type="radio"
                name={name}
                className="oev-hidden-input"
                aria-label={accentThemes[id].name}
                checked={id === accentTheme}
                onChange={() => setAccentTheme(id)}
              />
              <span className="oev-swatch-dot" style={{ background: accent, color: onAccent }}>
                <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
            </label>
          );
        })}
      </div>
      <p className="oev-note">{accentThemes[accentTheme].name}</p>
    </div>
  );
}
