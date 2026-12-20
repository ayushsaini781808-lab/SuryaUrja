import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Sun } from 'lucide-react';
import ThemePicker from './ThemePicker';

const PAGE_TITLES = {
    dashboard: 'Dashboard',
    homesolar: 'Solar calculator',
    multiday: '7-day forecast',
    models: 'Model evaluation',
    alerts: 'Grid alerts',
    weather: 'Weather and data',
    chat: 'AI assistant',
    auth: 'Account',
};

const PAGE_SUBTITLES = {
    dashboard: 'Today\u2019s output at the plant, hour by hour.',
    homesolar: 'Estimate generation, savings and subsidy for a home system.',
    multiday: 'Seven days of forecast from the CNN-LSTM + ENN model.',
    models: 'How the hybrid model compares with simpler baselines.',
    alerts: 'Deviations and grid events that need a decision.',
    weather: 'Where the weather inputs come from, and what the model does with them.',
    chat: 'Ask the Gemini-powered assistant about your plant and the forecast.',
    auth: 'Sign in to sync plants and settings.',
};

const NO_PLANT_TOOLS = new Set(['homesolar', 'auth']);

export default function Topbar({ selectedPlant, plants, onSelectPlant, onUpdateCapacity, overview, page }) {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(null); // text being typed; null means show the plant's capacity
    const kwInput = draft ?? String(selectedPlant.capacityKw);
    const wrapRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const changeKw = (val) => {
        setDraft(val);
        const num = parseFloat(val);
        if (!isNaN(num) && num > 0 && num <= 50000) onUpdateCapacity?.(num);
    };

    const showPlantTools = !NO_PLANT_TOOLS.has(page);

    return (
        <header className="page-head">
            <div>
                <h1 className="page-title">{PAGE_TITLES[page] || 'SuryaUrja'}</h1>
                <p className="page-sub">{PAGE_SUBTITLES[page]}</p>
            </div>

            <div className="page-tools">
                <ThemePicker />

                {showPlantTools && (
                    <>
                        <span className="tool-chip" title="Model accuracy on the 646-day holdout set">
                            R² <b>{overview.modelR2}</b>
                            <span style={{ width: 1, height: 16, background: 'var(--rule)' }} />
                            Error <b>{overview.dayAheadMaeKw} kW</b>
                        </span>

                        <label className="tool-chip" title="Plant capacity in kW">
                            Capacity
                            <input
                                type="number" min="0.1" max="50000" step="0.5"
                                value={kwInput}
                                onChange={(e) => changeKw(e.target.value)}
                                onBlur={() => setDraft(null)}
                                aria-label="Plant capacity in kilowatts"
                            />
                            kW
                        </label>

                        <div className="pop-wrap" ref={wrapRef}>
                            <button
                                type="button"
                                className="tool-chip tool-btn"
                                aria-haspopup="true"
                                aria-expanded={open}
                                onClick={() => setOpen(v => !v)}
                            >
                                <Sun size={15} strokeWidth={2.2} color="var(--sun-deep)" />
                                <b style={{ maxWidth: 170, overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedPlant.name}</b>
                                <ChevronDown size={14} />
                            </button>

                            {open && (
                                <div className="menu" role="menu">
                                    <div className="menu-head">Set capacity</div>
                                    <div className="kw-row">
                                        <input
                                            className="text-input"
                                            type="number" min="0.1" max="50000" step="0.5"
                                            value={kwInput}
                                            onChange={(e) => changeKw(e.target.value)}
                                            onBlur={() => setDraft(null)}
                                            placeholder="e.g. 200"
                                            aria-label="Capacity in kilowatts"
                                        />
                                        <span style={{ fontWeight: 600 }}>kW</span>
                                    </div>
                                    <div className="kw-presets">
                                        {[50, 100, 200, 500, 1000].map(kw => (
                                            <button
                                                key={kw}
                                                type="button"
                                                className={`chip ${Number(kwInput) === kw ? 'active-navy' : ''}`}
                                                onClick={() => { changeKw(String(kw)); setDraft(null); }}
                                            >
                                                {kw} kW
                                            </button>
                                        ))}
                                    </div>

                                    <div className="menu-head" style={{ borderTop: '1px solid var(--rule)' }}>Switch plant</div>
                                    {plants.map(p => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            role="menuitem"
                                            className={`menu-item ${p.id === selectedPlant.id ? 'on' : ''}`}
                                            onClick={() => {
                                                onSelectPlant(p);
                                                setDraft(null);
                                                setOpen(false);
                                            }}
                                        >
                                            <b>{p.name}</b>
                                            <span>{p.capacityKw} kW, {p.panelType}, {p.location}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}

                <span className="live"><i className="dot-live" /> Live</span>
            </div>
        </header>
    );
}
