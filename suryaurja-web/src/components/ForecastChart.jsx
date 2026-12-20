import {
    Area, AreaChart, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const rows = payload.filter(p => p.dataKey !== 'band' && typeof p.value === 'number');
    return (
        <div className="chart-tip">
            <div className="chart-tip-title">{label}</div>
            {rows.map(p => (
                <div key={p.dataKey} className="chart-tip-row">
                    <i style={{ background: p.color }} />
                    <span>{p.name}</span>
                    <b>{p.value.toFixed(1)} kW</b>
                </div>
            ))}
        </div>
    );
};

export default function ForecastChart({
    points = [],
    capacityKw = 200,
    showActual = true,
    showPredicted = true,
    showConfidence = true,
    showClearSky = true,
    selectedHour = null,
    onHourSelect = null,
}) {
    const data = points.map(p => ({
        time: p.timeLabel,
        hour: p.hour,
        predicted: p.predictedKw,
        actual: p.actualKw,
        clearSky: p.clearSkyKw,
        band: [p.lowerBoundKw, p.upperBoundKw],
    })).filter(p => p.hour >= 4 && p.hour <= 21);

    const tick = { fontSize: 12, fill: 'var(--ink-3)' };

    return (
        <ResponsiveContainer width="100%" height={300}>
            <AreaChart
                data={data}
                margin={{ top: 8, right: 12, left: -14, bottom: 0 }}
                onClick={e => {
                    if (onHourSelect && e?.activePayload?.[0]) {
                        const h = e.activePayload[0].payload.hour;
                        onHourSelect(points.find(p => p.hour === h) || null);
                    }
                }}
            >
                <defs>
                    <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--predicted)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="var(--predicted)" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--rule)" />
                <XAxis dataKey="time" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--rule-strong)' }} interval={1} />
                <YAxis tick={tick} tickLine={false} axisLine={false} domain={[0, capacityKw]} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--ink-4)', strokeDasharray: '3 3' }} />
                <Legend wrapperStyle={{ fontSize: 13, paddingTop: 10 }} iconType="plainline" />
                <ReferenceLine y={capacityKw} stroke="var(--fault)" strokeOpacity={0.55} strokeDasharray="4 4"
                    label={{ value: 'Capacity', fontSize: 12, fill: 'var(--fault-ink)', position: 'insideTopRight' }} />
                {selectedHour !== null && selectedHour !== undefined && (
                    <ReferenceLine x={String(selectedHour).padStart(2, '0') + ':00'} stroke="var(--ink)" strokeOpacity={0.55} strokeDasharray="4 4" />
                )}

                {showConfidence && (
                    <Area dataKey="band" name="Confidence band" type="monotone" stroke="none" fill="var(--predicted)" fillOpacity={0.14} activeDot={false} legendType="none" />
                )}
                {showClearSky && (
                    <Area dataKey="clearSky" name="Clear sky" type="monotone" stroke="var(--ink-3)" strokeDasharray="4 4" dot={false} fill="transparent" strokeWidth={1.2} activeDot={false} />
                )}
                {showPredicted && (
                    <Area dataKey="predicted" name="Forecast" type="monotone" stroke="var(--predicted)" strokeWidth={2.6} fill="url(#pGrad)" dot={false} activeDot={{ r: 5, fill: 'var(--predicted)', stroke: 'var(--paper)', strokeWidth: 2 }} />
                )}
                {showActual && (
                    <Area dataKey="actual" name="Measured (SCADA)" type="monotone" stroke="var(--actual)" strokeWidth={2.2} fill="transparent" dot={false} activeDot={{ r: 5, fill: 'var(--actual)', stroke: 'var(--paper)', strokeWidth: 2 }} />
                )}
            </AreaChart>
        </ResponsiveContainer>
    );
}
