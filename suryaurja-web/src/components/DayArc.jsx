import { useEffect, useMemo, useRef, useState } from 'react';
import Odometer from './Odometer';
import { sunModel, fmtClock } from '../lib/sun';

const H0 = 4;   // left edge of the strip, in clock hours
const H1 = 21;  // right edge

/* Sky colour by sun elevation (degrees): [elevation, top, bottom] */
const SKY = [
    [-10, [12, 24, 48], [26, 42, 82]],
    [-2, [59, 74, 130], [201, 122, 120]],
    [4, [94, 134, 196], [243, 178, 122]],
    [14, [111, 165, 216], [246, 217, 168]],
    [45, [79, 147, 218], [207, 229, 245]],
];
const SUN_LOW = [255, 138, 61];
const SUN_HIGH = [255, 224, 138];

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function skyAt(el) {
    if (el <= SKY[0][0]) return [rgb(SKY[0][1]), rgb(SKY[0][2])];
    for (let i = 1; i < SKY.length; i++) {
        if (el <= SKY[i][0]) {
            const t = (el - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0]);
            return [rgb(mix(SKY[i - 1][1], SKY[i][1], t)), rgb(mix(SKY[i - 1][2], SKY[i][2], t))];
        }
    }
    const last = SKY[SKY.length - 1];
    return [rgb(last[1]), rgb(last[2])];
}

/* Catmull-Rom spline through points, as an SVG path */
function smoothPath(pts) {
    if (!pts.length) return '';
    let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }
    return d;
}

export default function DayArc({ points, capacityKw, hour, onSelectHour, latitude, longitude, placeName, dayLabel }) {
    const wrapRef = useRef(null);
    const spotRef = useRef(null);
    const shownRef = useRef(H0);
    const [size, setSize] = useState({ w: 900, h: 360 });
    const [shown, setShown] = useState(H0);
    const [touched, setTouched] = useState(false);

    const target = hour ?? 12;
    const sun = useMemo(() => sunModel(latitude, longitude), [latitude, longitude]);

    /* track size */
    useEffect(() => {
        const el = wrapRef.current;
        if (!el) return undefined;
        const ro = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize({ w: Math.max(280, Math.round(width)), h: Math.max(240, Math.round(height)) });
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    /* the sun glides to the chosen hour; on first paint it rises from dawn */
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            shownRef.current = target;
            setShown(target);
            return undefined;
        }
        let raf;
        const step = () => {
            const d = target - shownRef.current;
            if (Math.abs(d) < 0.01) {
                shownRef.current = target;
                setShown(target);
                return;
            }
            shownRef.current += d * 0.085;
            setShown(shownRef.current);
            raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [target]);

    const { w: W, h: H } = size;
    const compact = W < 640;
    const horizonY = H - (compact ? 62 : 74);
    const arcTop = compact ? 160 : 135;
    const maxArcH = Math.max(60, horizonY - arcTop);
    const groundMax = compact ? 78 : 96;
    const xOf = (h) => ((h - H0) / (H1 - H0)) * W;

    const kwAt = (h) => {
        const a = points.find(p => p.hour === Math.floor(h));
        const b = points.find(p => p.hour === Math.ceil(h)) || a;
        if (!a) return 0;
        const t = h - Math.floor(h);
        return a.predictedKw + ((b?.predictedKw ?? a.predictedKw) - a.predictedKw) * t;
    };
    const yGround = (kw) => H - clamp(kw / Math.max(1, capacityKw * 0.8), 0, 1) * groundMax;

    const groundPts = useMemo(() => {
        const out = [];
        for (let h = H0; h <= H1; h++) out.push({ x: xOf(h), y: yGround(points.find(p => p.hour === h)?.predictedKw ?? 0) });
        return out;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [points, capacityKw, W, H]);
    const groundLine = smoothPath(groundPts);
    const groundArea = groundLine ? `${groundLine} L${W},${H} L0,${H} Z` : '';

    const arcPath = useMemo(() => {
        if (sun.sunrise == null || sun.maxElevation <= 0) return '';
        const pts = [];
        const from = Math.max(H0, sun.sunrise), to = Math.min(H1, sun.sunset);
        for (let h = from; h <= to + 0.001; h += 0.25) {
            const el = Math.max(0, sun.elevationAt(h));
            pts.push({ x: xOf(h), y: horizonY - (el / sun.maxElevation) * maxArcH });
        }
        return smoothPath(pts);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sun, W, H]);

    /* sun at the (animated) hour */
    const el = sun.elevationAt(shown);
    const sunX = xOf(shown);
    const sunY = horizonY - (el / Math.max(1, sun.maxElevation)) * maxArcH;
    const [skyTop, skyBot] = skyAt(el);
    const sunColor = rgb(mix(SUN_LOW, SUN_HIGH, clamp(el / 30, 0, 1)));
    const tone = el < 2 ? 'dark' : 'light';
    const markY = yGround(kwAt(shown));

    /* readout for the chosen hour */
    const point = points.find(p => p.hour === target);
    const elSel = sun.elevationAt(target);

    const select = (h) => {
        const hc = clamp(h, H0, H1);
        const p = points.find(q => q.hour === hc);
        if (p && hc !== target) {
            setTouched(true);
            onSelectHour?.(p);
        }
    };
    const onPointer = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        if (spotRef.current) {
            spotRef.current.setAttribute('cx', x);
            spotRef.current.setAttribute('cy', e.clientY - rect.top);
        }
        if (e.type === 'pointerdown' || e.pointerType === 'mouse' || e.buttons) {
            select(Math.round(H0 + (x / rect.width) * (H1 - H0)));
        }
    };
    const onKey = (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); select(target + 1); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); select(target - 1); }
    };

    const ticks = [6, 9, 12, 15, 18, 21];

    return (
        <section
            className="arc"
            ref={wrapRef}
            data-tone={tone}
            style={{ '--sky-top': skyTop, '--sky-bot': skyBot }}
            aria-label="Day arc: sun position and forecast output through the day"
        >
            <svg
                className="arc-svg"
                width={W} height={H} viewBox={`0 0 ${W} ${H}`}
                role="slider" tabIndex={0}
                aria-valuemin={H0} aria-valuemax={H1} aria-valuenow={target}
                aria-valuetext={`${String(target).padStart(2, '0')}:00, ${point ? point.predictedKw.toFixed(1) : 0} kilowatts`}
                onPointerMove={onPointer} onPointerDown={onPointer} onKeyDown={onKey}
            >
                <defs>
                    <clipPath id="arc-sky"><rect x="0" y="0" width={W} height={horizonY} /></clipPath>
                    <clipPath id="arc-ground"><path d={groundArea} /></clipPath>
                    <pattern id="arc-cells" width="22" height="22" patternUnits="userSpaceOnUse">
                        <rect width="22" height="22" style={{ fill: 'var(--field)' }} />
                        <path d="M0 .5H22M.5 0V22" style={{ stroke: 'var(--busbar)', strokeOpacity: 0.34 }} strokeWidth="1" fill="none" />
                        <path d="M0 11.5H22" style={{ stroke: 'var(--busbar)', strokeOpacity: 0.14 }} strokeWidth="1" fill="none" />
                    </pattern>
                    <radialGradient id="arc-spot" gradientUnits="userSpaceOnUse" cx="-300" cy="-300" r="150" ref={spotRef}>
                        <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
                        <stop offset="1" stopColor="#fff" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="arc-glow">
                        <stop offset="0" stopColor={sunColor} stopOpacity="0.55" />
                        <stop offset="1" stopColor={sunColor} stopOpacity="0" />
                    </radialGradient>
                </defs>

                {/* sun path, drawn from the real elevation curve for this latitude and date */}
                {arcPath && <path d={arcPath} fill="none" stroke="var(--arc-ink-2)" strokeWidth="1.2" strokeDasharray="2 6" strokeLinecap="round" opacity=".8" />}

                {/* the sun */}
                <g clipPath="url(#arc-sky)">
                    <circle cx={sunX} cy={sunY} r="64" fill="url(#arc-glow)" />
                    <circle cx={sunX} cy={sunY} r="15" fill={sunColor} />
                </g>

                {/* below the horizon: the plant field */}
                <rect x="0" y={horizonY} width={W} height={H - horizonY} style={{ fill: 'var(--cell-deep)' }} />
                <line x1="0" x2={W} y1={horizonY} y2={horizonY} style={{ stroke: 'var(--busbar)' }} strokeOpacity=".5" />

                {/* forecast output as terrain, filled with a PV cell grid that the pointer lights */}
                <g className="arc-sunrise">
                    <path d={groundArea} fill="url(#arc-cells)" />
                    <g clipPath="url(#arc-ground)"><rect x="0" y="0" width={W} height={H} fill="url(#arc-spot)" /></g>
                    <path d={groundLine} fill="none" style={{ stroke: 'var(--sun-hot)' }} strokeWidth="2" strokeLinejoin="round" />
                </g>

                {/* chosen hour: line from the sun down to the output curve */}
                {el > -4 && <line x1={sunX} x2={sunX} y1={Math.min(sunY + 18, horizonY)} y2={markY} stroke="var(--arc-ink)" strokeOpacity=".4" strokeDasharray="3 4" />}
                <circle cx={sunX} cy={markY} r="5" style={{ fill: 'var(--sun-hot)' }} stroke="#fff" strokeWidth="2" />

                {ticks.map(h => (
                    <text key={h} x={clamp(xOf(h), 16, W - 16)} y={H - 10} textAnchor="middle" fontSize="12" fill="#fff" fillOpacity=".72">
                        {String(h).padStart(2, '0')}:00
                    </text>
                ))}
            </svg>

            <div className="arc-read">
                <div className="arc-when">{dayLabel}{placeName ? `, ${placeName}` : ''}</div>
                <div className="arc-big">
                    <span className="arc-time">{String(target).padStart(2, '0')}:00</span>
                    <span className="arc-power">
                        <Odometer value={point?.predictedKw ?? 0} decimals={1} /><small>kW</small>
                    </span>
                </div>
                <div className="arc-meta">
                    {elSel > 0
                        ? `The sun is ${Math.round(elSel)}° above the horizon. It rises at ${fmtClock(sun.sunrise)} and sets at ${fmtClock(sun.sunset)}.`
                        : `The sun is below the horizon. It rises at ${fmtClock(sun.sunrise)} and sets at ${fmtClock(sun.sunset)}.`}
                </div>
            </div>
            <div className={`arc-hint ${touched ? 'gone' : ''}`}>Move across the sky to change the hour</div>
        </section>
    );
}
