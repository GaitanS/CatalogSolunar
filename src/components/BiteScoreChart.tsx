'use client';

/**
 * Scor solunar pe ore — curbă 24h (0–100) cu vârful zilei și punctul „acum".
 * Design: card dark premium, accent auriu, în linia vizuală a redesign-ului mobil.
 */

import { useEffect, useState } from 'react';
import { DaySolunarData, formatTime } from '@/lib/solunar';
import { computeBiteCurve, dayAxis, getBitePeak } from '@/lib/biteScore';

interface BiteScoreChartProps {
    day: DaySolunarData;
    isToday?: boolean;
}

const W = 320;
const H = 64;

export default function BiteScoreChart({ day, isToday = true }: BiteScoreChartProps) {
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        // „acum" doar pe client, ca să evităm hydration mismatch
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(id);
    }, []);

    const axis = dayAxis(day.date);
    const curve = computeBiteCurve(day);
    const peak = getBitePeak(curve, day);

    let lineD = '';
    curve.forEach((v, i) => {
        const x = (i / (curve.length - 1)) * W;
        const y = H - 3 - (v / 100) * (H - 8);
        lineD += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    });
    const areaD = `${lineD} L${W} ${H} L0 ${H} Z`;

    let nowX = -20;
    let nowY = -20;
    if (isToday && now) {
        const frac = axis.fraction(now);
        const fi = frac * (curve.length - 1);
        const i0 = Math.floor(fi);
        const v = curve[i0] + (curve[Math.min(curve.length - 1, i0 + 1)] - curve[i0]) * (fi - i0);
        nowX = frac * W;
        nowY = H - 3 - (v / 100) * (H - 8);
    }

    return (
        <div className="dc-card p-4">
            <div className="flex items-baseline justify-between">
                <p className="text-[10px] text-night-400 uppercase font-bold tracking-wider">Scor solunar pe ore</p>
                <p className="text-[11px] font-semibold text-amber-300 tabular-nums">
                    vârf {formatTime(peak.time)} · scor {peak.score}
                </p>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block w-full h-16 mt-3">
                <path d={areaD} className="fill-amber-300/15" />
                <path d={lineD} className="fill-none stroke-amber-300" strokeWidth={1.6} />
                <circle cx={nowX} cy={nowY} r={3.2} className="fill-white stroke-white/30" strokeWidth={3} />
            </svg>
            <div className="relative flex justify-between mt-1 text-[10px] text-night-400 tabular-nums">
                <span>00</span>
                    {axis.ticks.map(({ label, percent }) => (
                        <span className="absolute -translate-x-1/2" key={label} style={{ left: `${percent}%` }}>{label}</span>
                    ))}
                    <span>24</span>
            </div>
            <p className="text-[10px] text-night-400/80 mt-2 leading-relaxed">
                Indice orientativ din faza Lunii, intervalele solunare și lumina zilei. Nu este o probabilitate de captură.
            </p>
        </div>
    );
}
