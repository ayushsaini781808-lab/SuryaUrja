import { useState } from 'react';
import { THEMES, applyTheme, initialTheme } from '../lib/theme';

export default function ThemePicker() {
    const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || initialTheme());

    const pick = (id) => {
        applyTheme(id);
        setTheme(id);
    };

    return (
        <div className="themes" role="group" aria-label="Colour theme">
            {THEMES.map(t => (
                <button
                    key={t.id}
                    type="button"
                    className="theme-dot"
                    aria-pressed={theme === t.id}
                    aria-label={`${t.name} theme`}
                    title={`${t.name}: ${t.note}`}
                    style={{ '--a': t.swatch[0], '--b': t.swatch[1] }}
                    onClick={() => pick(t.id)}
                />
            ))}
        </div>
    );
}
