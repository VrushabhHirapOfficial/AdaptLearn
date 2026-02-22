import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Calendar, TrendingUp } from 'lucide-react';

/**
 * ActivityHeatmap — GitHub-style contribution graph (full year)
 */
export default function ActivityHeatmap({ activityNode = null }) {
    const CELL = 13;   // px per cell
    const GAP = 3;     // px gap
    const STEP = CELL + GAP; // 16px per column

    // ── 1. Date → count map ───────────────────────────────────────
    const activityMap = useMemo(() => {
        if (!activityNode || typeof activityNode !== 'object') return {};
        const map = {};
        Object.entries(activityNode).forEach(([key, val]) => {
            if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
                map[key] = (map[key] || 0) + 1;
            } else {
                const ts = typeof val === 'object' ? val?.timestamp : null;
                if (!ts) return;
                try {
                    const d = new Date(ts);
                    if (!isNaN(d.getTime())) {
                        const dk = d.toISOString().split('T')[0];
                        map[dk] = (map[dk] || 0) + 1;
                    }
                } catch (_) { }
            }
        });
        return map;
    }, [activityNode]);

    // ── 2. Build weeks ────────────────────────────────────────────
    const { weeks, monthMarkers } = useMemo(() => {
        const today = new Date();
        const start = new Date(today);
        start.setDate(today.getDate() - 364);
        start.setDate(start.getDate() - start.getDay()); // rewind to Sunday

        const allDays = [];
        const cur = new Date(start);
        while (cur <= today) {
            allDays.push(new Date(cur));
            cur.setDate(cur.getDate() + 1);
        }

        const weeksArr = [];
        for (let i = 0; i < allDays.length; i += 7) weeksArr.push(allDays.slice(i, i + 7));

        // Month markers: record the week-index where each month first appears
        const markers = [];
        let lastMonth = -1;
        weeksArr.forEach((week, wi) => {
            const m = week[0].getMonth();
            if (m !== lastMonth) {
                markers.push({
                    label: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(week[0]),
                    weekIndex: wi,
                });
                lastMonth = m;
            }
        });

        // Filter overlapping labels: if two are < 3 cols apart, drop the first (partial) one
        const filtered = [];
        for (let i = 0; i < markers.length; i++) {
            const next = markers[i + 1];
            if (next && next.weekIndex - markers[i].weekIndex < 3) {
                // This month is too short (partial) — skip it, keep the next one
                continue;
            }
            filtered.push(markers[i]);
        }

        return { weeks: weeksArr, monthMarkers: filtered };
    }, []);

    // ── 3. Stats ──────────────────────────────────────────────────
    const stats = useMemo(() => {
        const total = Object.keys(activityMap).length;
        const now = new Date();
        const thisWeekStart = new Date(now);
        thisWeekStart.setDate(now.getDate() - now.getDay());
        const thisWeek = Object.keys(activityMap).filter(d => new Date(d) >= thisWeekStart).length;
        const sortedDates = Object.keys(activityMap).sort();
        let longest = 0, streak = 0;
        for (let i = 0; i < sortedDates.length; i++) {
            if (i === 0) { streak = 1; longest = 1; continue; }
            const diff = (new Date(sortedDates[i]) - new Date(sortedDates[i - 1])) / 86400000;
            streak = diff === 1 ? streak + 1 : 1;
            longest = Math.max(longest, streak);
        }
        return { total, thisWeek, longest };
    }, [activityMap]);

    // ── 4. Colour ─────────────────────────────────────────────────
    const getColor = (count) => {
        if (!count) return 'bg-[hsl(var(--muted)/0.35)]';
        if (count === 1) return 'bg-emerald-400/30 dark:bg-emerald-500/25';
        if (count <= 3) return 'bg-emerald-500/55 dark:bg-emerald-500/50';
        if (count <= 6) return 'bg-emerald-500/80 dark:bg-emerald-400/75';
        return 'bg-emerald-500 dark:bg-emerald-400';
    };

    const legendColors = [
        'bg-[hsl(var(--muted)/0.35)]',
        'bg-emerald-400/30 dark:bg-emerald-500/25',
        'bg-emerald-500/55 dark:bg-emerald-500/50',
        'bg-emerald-500/80 dark:bg-emerald-400/75',
        'bg-emerald-500 dark:bg-emerald-400',
    ];

    const fmt = (d) =>
        new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(d);

    const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

    return (
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 className="font-black text-sm flex items-center gap-2">
                        <Calendar size={15} className="text-emerald-500" />
                        Learning Activity
                    </h3>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                        One year of daily visits
                    </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {[
                        { label: 'Active Days', value: stats.total, icon: Calendar },
                        { label: 'This Week', value: stats.thisWeek, icon: TrendingUp },
                        { label: 'Best Streak', value: `${stats.longest}d`, icon: Flame },
                    ].map((s) => (
                        <div key={s.label} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/40 border border-border text-[10px]">
                            <s.icon size={11} className="text-emerald-500" />
                            <span className="font-black">{s.value}</span>
                            <span className="text-muted-foreground">{s.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Grid area */}
            <div className="overflow-x-auto pb-1 scrollbar-hide">
                <div className="inline-flex">
                    {/* Day labels */}
                    <div className="flex flex-col mr-2 shrink-0" style={{ paddingTop: 18 }}>
                        {DAY_LABELS.map((label, i) => (
                            <div
                                key={i}
                                style={{ height: CELL, marginBottom: i < 6 ? GAP : 0 }}
                                className="flex items-center text-[9px] font-semibold text-muted-foreground"
                            >
                                {label}
                            </div>
                        ))}
                    </div>

                    {/* Weeks + month labels */}
                    <div className="relative">
                        {/* Month labels — absolute positioned at exact pixel offsets */}
                        <div className="relative h-[14px] mb-1">
                            {monthMarkers.map((m) => (
                                <span
                                    key={m.label + m.weekIndex}
                                    className="absolute text-[10px] font-bold text-muted-foreground"
                                    style={{ left: m.weekIndex * STEP }}
                                >
                                    {m.label}
                                </span>
                            ))}
                        </div>

                        {/* Cell grid */}
                        <div className="flex" style={{ gap: GAP }}>
                            {weeks.map((week, wi) => (
                                <div key={wi} className="flex flex-col" style={{ gap: GAP }}>
                                    {week.map((day, di) => {
                                        const key = day.toISOString().split('T')[0];
                                        const count = activityMap[key] || 0;
                                        const isFuture = day > new Date();
                                        return (
                                            <motion.div
                                                key={key}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: isFuture ? 0.12 : 1 }}
                                                transition={{ delay: (wi * 7 + di) * 0.0005 }}
                                                title={isFuture ? '' : count ? `${count} visit${count > 1 ? 's' : ''} · ${fmt(day)}` : `No visits · ${fmt(day)}`}
                                                style={{ width: CELL, height: CELL }}
                                                className={`rounded-[3px] cursor-help transition-transform hover:scale-[1.6] hover:ring-2 hover:ring-emerald-400/60 hover:z-10 ${isFuture ? 'bg-muted/15' : getColor(count)}`}
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground font-medium pt-1">
                <span>Less</span>
                {legendColors.map((c, i) => (
                    <div key={i} className={`w-[11px] h-[11px] rounded-[2px] ${c}`} />
                ))}
                <span>More</span>
            </div>
        </div>
    );
}
