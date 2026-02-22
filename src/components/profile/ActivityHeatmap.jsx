import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * ActivityHeatmap
 *
 * Prop:
 *   activityNode — the raw Firebase `activity` node value (object or null).
 *                  Accepts two shapes:
 *                    A) Date-keyed:    { "2026-02-22": { timestamp, action } }
 *                    B) Push-ID keyed: { "-NxABC": { timestamp, action } }
 *
 * Displays a 26-week (182-day) grid. Each square = one calendar day.
 * · Visited → coloured square (intensity by visit count)
 * · Not visited → blank / lightest grey
 */
export default function ActivityHeatmap({ activityNode = null }) {
    // 1. Build date→count map from either Firebase structure
    const activityMap = useMemo(() => {
        if (!activityNode || typeof activityNode !== 'object') return {};

        const map = {};
        Object.entries(activityNode).forEach(([key, val]) => {
            // Case A: key is already a date string "YYYY-MM-DD"
            if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
                map[key] = (map[key] || 0) + 1;
                return;
            }
            // Case B: key is a Firebase push-ID — extract date from timestamp
            const ts = typeof val === 'object' ? val?.timestamp : null;
            if (!ts) return;
            try {
                const d = new Date(ts);
                if (!isNaN(d.getTime())) {
                    const dateStr = d.toISOString().split('T')[0];
                    map[dateStr] = (map[dateStr] || 0) + 1;
                }
            } catch (_) { }
        });
        return map;
    }, [activityNode]);

    // 2. Generate 182 days (26 weeks), oldest first
    const days = useMemo(() => {
        const arr = [];
        const today = new Date();
        for (let i = 364; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            arr.push(d);
        }
        return arr;
    }, []);

    // 3. Intensity level
    const getLevel = (count) => {
        if (!count) return 0;
        if (count === 1) return 1;
        if (count <= 3) return 2;
        if (count <= 6) return 3;
        return 4;
    };

    const COLORS = [
        'bg-muted/30',    // 0 – no visit
        'bg-primary/20',  // 1
        'bg-primary/40',  // 2
        'bg-primary/65',  // 3
        'bg-primary',     // 4
    ];

    const fmt = (d) =>
        new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d);

    const fmtMon = (d) =>
        new Intl.DateTimeFormat('en-US', { month: 'short' }).format(d);

    return (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h3 className="font-bold text-sm">Learning Activity</h3>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                        Daily visits over the last year
                    </p>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
                    <span>Less</span>
                    {COLORS.map((c, i) => (
                        <div key={i} className={`w-2.5 h-2.5 rounded-sm ${c}`} />
                    ))}
                    <span>More</span>
                </div>
            </div>

            {/* Grid */}
            <div className="overflow-x-auto pb-3 scrollbar-hide">
                <div className="grid grid-flow-col grid-rows-7 gap-1.5 min-w-max">
                    {days.map((day, idx) => {
                        const key = day.toISOString().split('T')[0];
                        const count = activityMap[key] || 0;
                        const level = getLevel(count);
                        return (
                            <motion.div
                                key={key}
                                initial={{ opacity: 0, scale: 0.4 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.0008 }}
                                title={count
                                    ? `${count} visit${count > 1 ? 's' : ''} · ${fmt(day)}`
                                    : `No visit · ${fmt(day)}`
                                }
                                className={`w-3 h-3 rounded-sm cursor-help transition-transform hover:scale-150 hover:ring-2 hover:ring-primary/50 ${COLORS[level]}`}
                            />
                        );
                    })}
                </div>

                {/* Month labels */}
                <div className="flex justify-between mt-2 text-[9px] text-muted-foreground font-bold uppercase tracking-widest">
                    {[0, 0.25, 0.50, 0.75, 1].map((frac, i) => {
                        const idx = Math.min(Math.floor(frac * (days.length - 1)), days.length - 1);
                        return <span key={i}>{fmtMon(days[idx])}</span>;
                    })}
                </div>
            </div>
        </div>
    );
}
