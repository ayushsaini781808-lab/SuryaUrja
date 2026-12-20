import { useEffect, useState } from 'react';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Rolling-digit number. Each digit is a vertical strip that slides to its
 * value, so a changing reading visibly turns over instead of swapping.
 * On first paint every digit starts at 0 and rolls up to the value.
 */
export default function Odometer({ value, decimals = 0, className = '' }) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const id = requestAnimationFrame(() => setReady(true));
        return () => cancelAnimationFrame(id);
    }, []);

    const num = Number(value);
    const text = Number.isFinite(num)
        ? num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false })
        : String(value ?? '');
    const chars = text.split('');
    const n = chars.length;

    return (
        <span className={`odo ${className}`} role="text" aria-label={text}>
            {chars.map((ch, i) => {
                const key = n - i; // index from the right keeps columns stable when length changes
                if (ch >= '0' && ch <= '9') {
                    return (
                        <span className="odo-col" key={key} aria-hidden="true">
                            <span className="odo-strip" style={{ '--d': ready ? Number(ch) : 0 }}>
                                {DIGITS.map(d => <i key={d}>{d}</i>)}
                            </span>
                        </span>
                    );
                }
                return <span className="odo-static" key={key} aria-hidden="true">{ch}</span>;
            })}
        </span>
    );
}
