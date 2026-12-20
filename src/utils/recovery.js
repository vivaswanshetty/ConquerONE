import { dayKey } from "./streak.js";

// A planned movement by itself is not evidence of a completed set.
export function latestMuscleWork(history, catalog, groups, today = dayKey()) {
    const latest = {};
    for (const workout of history) {
        const time = workout.completedAt;
        const completed = new Date(time?.seconds != null ? time.seconds * 1000 : time);
        const date = workout.date || (time && Number.isFinite(+completed) && dayKey(completed));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today || !Array.isArray(workout.exercises)) continue;
        const days = (Date.parse(today) - Date.parse(date)) / 86400000;
        if (!Number.isFinite(days)) continue;
        for (const ex of workout.exercises) {
            if (!ex?.name || ex.skipped) continue;
            const name = ex.name.trim();
            const group = groups.find(g => g.toLowerCase() === ex.muscleGroup?.toLowerCase())
                || catalog.get(name.toLowerCase())?.muscleGroup;
            if (!groups.includes(group) || latest[group]?.date > date) continue;
            const logs = ex.loggedSets || ex.logs;
            if (!Array.isArray(logs)) continue;
            const count = logs.filter(set => set && !set.skipped && set.completed !== false &&
                (set.completed === true || set.reps > 0 || set.durationSec > 0)).length;
            if (!count) continue;
            if (latest[group]?.date !== date) latest[group] = { date, days, sets: 0, exercises: [] };
            latest[group].sets += count;
            if (!latest[group].exercises.includes(name)) latest[group].exercises.push(name);
        }
    }
    return latest;
}
