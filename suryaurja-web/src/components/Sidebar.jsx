import { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, CalendarDays, BrainCircuit, Bell, Cloud, MessageSquare, User, Calculator } from 'lucide-react';
import { sunModel, localHourNow, fmtClock } from '../lib/sun';

const NAV = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'homesolar', icon: Calculator, label: 'Solar calculator' },
    { id: 'multiday', icon: CalendarDays, label: '7-day forecast' },
    { id: 'models', icon: BrainCircuit, label: 'Model evaluation' },
    { id: 'alerts', icon: Bell, label: 'Grid alerts' },
    { id: 'weather', icon: Cloud, label: 'Weather and data' },
    { id: 'chat', icon: MessageSquare, label: 'AI assistant' },
    { id: 'auth', icon: User, label: 'Account' },
];

export default function Sidebar({ activePage, onNavigate, alertCount, latitude, longitude }) {
    const [, setTick] = useState(0);
    useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 60000);
        return () => clearInterval(id);
    }, []);

    const sun = useMemo(() => sunModel(latitude, longitude), [latitude, longitude]);
    const elevation = sun.elevationAt(localHourNow(latitude, longitude));
    const up = elevation > 0;
    const activeIndex = Math.max(0, NAV.findIndex(n => n.id === activePage));

    return (
        <nav className="sidebar" aria-label="Main">
            <button type="button" className="brand" onClick={() => onNavigate('dashboard')} aria-label="SuryaUrja home">
                <span className="brand-deva" lang="hi">सूर्यऊर्जा</span>
                <span className="brand-latin">SuryaUrja</span>
            </button>

            <div className="nav-list" style={{ '--i': activeIndex }}>
                <span className="nav-dot" aria-hidden="true" />
                {NAV.map(({ id, icon: Icon, label }) => (
                    <button
                        key={id}
                        type="button"
                        className={`nav-item ${activePage === id ? 'active' : ''}`}
                        onClick={() => onNavigate(id)}
                        aria-current={activePage === id ? 'page' : undefined}
                        title={label}
                    >
                        <Icon size={18} strokeWidth={activePage === id ? 2.2 : 1.8} />
                        <span className="nav-label">{label}</span>
                        {id === 'alerts' && alertCount > 0 && <span className="nav-badge">{alertCount}</span>}
                    </button>
                ))}
            </div>

            <div className="sun-read">
                <div className="sun-read-top">
                    <span className="sun-read-deg">{up ? `${Math.round(elevation)}°` : '—'}</span>
                    <span className="sun-read-label">{up ? 'sun above the horizon' : 'sun is below the horizon'}</span>
                </div>
                <div className="sun-read-times">
                    <span>Rises {fmtClock(sun.sunrise)}</span>
                    <span>Sets {fmtClock(sun.sunset)}</span>
                </div>
            </div>
        </nav>
    );
}
