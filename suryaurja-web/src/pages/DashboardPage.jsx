import { useState } from 'react';
import { CalendarDays, Wrench, PlugZap, TrendingUp, FlaskConical } from 'lucide-react';
import ForecastChart from '../components/ForecastChart';
import DayArc from '../components/DayArc';
import Odometer from '../components/Odometer';
import { WEATHER_CONDITIONS } from '../data/solarData';

const PERSONAS = [
    { id: 'PLANT_OPERATOR', label: 'Plant operator', icon: Wrench, focus: 'Daily peak and curtailment risk' },
    { id: 'GRID_MANAGER', label: 'Grid manager', icon: PlugZap, focus: 'Ramp rate and voltage variance' },
    { id: 'ENERGY_TRADER', label: 'Energy trader', icon: TrendingUp, focus: 'Day-ahead margin and confidence bounds' },
    { id: 'RESEARCHER', label: 'Researcher', icon: FlaskConical, focus: 'Loss metrics (R², MAE, RMSE)' },
];

const PERSONA_INSIGHTS = {
    PLANT_OPERATOR: (peak, cap) => `Peak ENN forecast ${peak.toFixed(1)} kW exceeds 88% of ${cap} kW capacity. Schedule inverter maintenance during the 00:00–05:00 low-irradiance window.`,
    GRID_MANAGER: (peak) => `Solar ramp rate at 09:00–11:00 is projected at +${(peak * 0.06).toFixed(1)} kW per hour. Pre-activate reserve generators.`,
    ENERGY_TRADER: (peak) => `Day-ahead spot bid window is 10:00–15:00. CNN-LSTM+ENN confidence bounds are ±${(peak * 0.06).toFixed(1)} kW. Recommend a risk-adjusted bid of 92% of forecast volume.`,
    RESEARCHER: () => 'The CNN block extracts 64 irradiance feature maps and the LSTM captures a 168-hour temporal horizon. The ENN reaches R² 0.9991 on the 646-day holdout.',
};

function LedgerCell({ label, value, decimals, unit, note, onClick }) {
    const body = (
        <>
            <div className="ledger-label">{label}</div>
            <div className="ledger-value">
                <Odometer value={value} decimals={decimals} />
                {unit && <span className="ledger-unit">{unit}</span>}
            </div>
            <div className="ledger-note">{note}</div>
        </>
    );
    return onClick
        ? <button type="button" className="ledger-cell" onClick={onClick}>{body}</button>
        : <div className="ledger-cell">{body}</div>;
}

export default function DashboardPage({
    selectedPlant,
    selectedPersona, onSelectPersona,
    daySummaries, selectedDayIndex,
    activeHourPoint, onSelectHour,
    overview, setPage,
    latitude, longitude, locationName,
}) {
    const [personaId, setPersonaId] = useState(selectedPersona || 'PLANT_OPERATOR');
    const currentDay = daySummaries[selectedDayIndex] || daySummaries[0];
    const points = currentDay?.hourlyPoints || [];
    const hour = activeHourPoint?.hour ?? 12;
    const point = points.find(p => p.hour === hour) || activeHourPoint;
    const persona = PERSONAS.find(p => p.id === personaId) || PERSONAS[0];
    const sky = point ? (WEATHER_CONDITIONS[point.condition] || WEATHER_CONDITIONS.CLEAR_SUNNY).label : '--';
    const place = (locationName || '').replace(/\s*\(.*\)\s*$/, '');

    const pickPersona = (id) => {
        setPersonaId(id);
        onSelectPersona?.(id);
    };

    const conditions = point ? [
        ['Temperature', point.temperature, '°C'],
        ['Humidity', point.humidity, '%'],
        ['Wind', point.windSpeed, 'm/s'],
        ['Cloud cover', point.cloudCover, '%'],
        ['Sky', sky, ''],
        ['Global irradiance', point.ghi, 'W/m²'],
        ['Direct irradiance', point.dni, 'W/m²'],
        ['Diffuse irradiance', point.dhi, 'W/m²'],
    ] : [];

    return (
        <div>
            <DayArc
                points={points}
                capacityKw={selectedPlant.capacityKw}
                hour={hour}
                onSelectHour={onSelectHour}
                latitude={latitude}
                longitude={longitude}
                placeName={place}
                dayLabel={`${currentDay?.dayName ?? 'Today'}, ${currentDay?.dateString ?? ''}`}
            />

            <div className="ledger">
                <LedgerCell
                    label="Generating now" value={overview.currentGenerationKw} decimals={1} unit="kW"
                    note={`${overview.capacityUtilizationPercent}% of ${selectedPlant.capacityKw} kW capacity`}
                />
                <LedgerCell
                    label="Peak tomorrow" value={overview.nextDayPeakKw} decimals={1} unit="kW"
                    note="Expected around 12:30"
                />
                <LedgerCell
                    label="Energy expected today" value={Math.round(overview.todayTotalKwh)} decimals={0} unit="kWh"
                    note="Forecast for the full day"
                />
                <LedgerCell
                    label="Forecast accuracy (R²)" value={overview.modelR2} decimals={4}
                    note={`Average error ${overview.dayAheadMaeKw} kW`}
                    onClick={() => setPage('models')}
                />
            </div>

            <div className="dash-grid">
                <div>
                    <div className="panel-head">
                        <div>
                            <h2 className="section-title">Actual and predicted power</h2>
                            <p className="section-sub" style={{ marginBottom: 0 }}>Click the chart to inspect an hour. Click a legend name to hide a curve.</p>
                        </div>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage('multiday')}>
                            <CalendarDays size={14} /> 7-day forecast
                        </button>
                    </div>
                    <div className="plate" style={{ padding: '18px 14px 8px' }}>
                        <ForecastChart
                            points={points}
                            capacityKw={selectedPlant.capacityKw}
                            showActual={selectedDayIndex === 0}
                            showPredicted
                            showConfidence
                            showClearSky
                            selectedHour={hour}
                            onHourSelect={onSelectHour}
                        />
                    </div>

                    <div style={{ marginTop: 34 }}>
                        <h2 className="section-title">Read the forecast as</h2>
                        <div className="seg" role="group" aria-label="Role" style={{ marginTop: 10 }}>
                            {PERSONAS.map(p => (
                                <button key={p.id} type="button" aria-pressed={personaId === p.id} onClick={() => pickPersona(p.id)}>
                                    <p.icon size={15} /> {p.label}
                                </button>
                            ))}
                        </div>
                        <p className="note">
                            <b>{persona.focus}.</b> {PERSONA_INSIGHTS[personaId]?.(overview.nextDayPeakKw, selectedPlant.capacityKw)}
                        </p>
                    </div>
                </div>

                <div>
                    <h2 className="section-title">Conditions at {String(hour).padStart(2, '0')}:00</h2>
                    <p className="section-sub" style={{ marginBottom: 6 }}>Inputs the model used for this hour.</p>
                    <dl className="dl">
                        {conditions.map(([label, value, unit]) => (
                            <div className="dl-row" key={label}>
                                <dt>{label}</dt>
                                <span className="leader" />
                                <dd>{value}{unit && <small>{unit}</small>}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </div>
    );
}
