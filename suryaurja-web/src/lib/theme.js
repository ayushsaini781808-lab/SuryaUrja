// Theme registry. Each theme is a block of CSS variables in index.css,
// selected with <html data-theme="...">.
export const THEMES = [
    { id: 'daylight', name: 'Daylight', note: 'Cool white, silicon blue', swatch: ['#F1F3EF', '#14295A', '#F5A524'] },
    { id: 'dusk', name: 'Dusk', note: 'Dark, for control rooms', swatch: ['#0E1627', '#3C6BD0', '#FFB63D'] },
    { id: 'monsoon', name: 'Monsoon', note: 'Rain-washed teal', swatch: ['#E8EEEC', '#0F5E5A', '#F2A93B'] },
    { id: 'marigold', name: 'Marigold', note: 'Festival maroon and saffron', swatch: ['#F8F0DF', '#7A1F2B', '#E8890C'] },
];

const KEY = 'suryaurja-theme';

export function initialTheme() {
    try {
        const saved = localStorage.getItem(KEY);
        if (THEMES.some(t => t.id === saved)) return saved;
    } catch { /* storage blocked: fall back to default */ }
    return 'daylight';
}

export function applyTheme(id) {
    document.documentElement.dataset.theme = id;
    try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
}
