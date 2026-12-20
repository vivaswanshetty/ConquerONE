// A training day follows the device calendar. Do date arithmetic on UTC day
// numbers so a daylight-saving change never skips or duplicates a date.
export function dayKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function shiftDay(key, days) {
    const d = new Date(key + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

export function formatDay(key) {
    const d = new Date(key + "T12:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(d.getFullYear() !== new Date().getFullYear() && { year: "numeric" }) });
}

export function freezeSummary(log, today = dayKey()) {
    const dates = log.map(f => f.date).filter(date => date >= today).sort();
    if (!dates.length) return "Protect today or plan a break in advance.";
    let end = dates[0];
    for (const date of dates.slice(1)) {
        if (date !== shiftDay(end, 1)) break;
        end = date;
    }
    if (dates[0] === today) return end === today ? "Protected today" : "Protected through " + formatDay(end);
    return "Scheduled for " + formatDay(dates[0]) + (end !== dates[0] ? " – " + formatDay(end) : "");
}

export function updateFreezeLog(log, start, days, reason, note, remove = false) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || shiftDay(start, 0) !== start || start < dayKey() ||
        !Number.isSafeInteger(days) || days < 1) throw new Error("Invalid freeze dates");
    const entries = new Map(log.map(f => [f.date, f]));
    const timestamp = new Date().toISOString();
    for (let i = 0; i < days; i++) {
        const date = shiftDay(start, i);
        if (remove) entries.delete(date);
        else entries.set(date, { date, reason: reason || "Rest & Recovery", note: note || "", timestamp });
    }
    return [...entries.values()].sort((a, b) => b.date.localeCompare(a.date));
}

// Only actual workouts earn days. A scheduled freeze must never hide a gap
// between the last workout and the start of the break.
export function daysExcused(lastWorkout, today, freezeDates = []) {
    if (!lastWorkout || !today) return false;
    const protectedDays = new Set(freezeDates);
    const cursor = new Date(lastWorkout + "T00:00:00Z");
    const end = Date.parse(today + "T00:00:00Z");
    while (cursor.setUTCDate(cursor.getUTCDate() + 1) < end) {
        if (cursor.getUTCDay() !== 0 && !protectedDays.has(cursor.toISOString().slice(0, 10))) return false;
    }
    return true;
}

export function streakAfterWorkout(streak, lastDate, today, freezeDates) {
    if (lastDate === today) return Math.max(1, streak);
    return daysExcused(lastDate, today, freezeDates) ? streak + 1 : 1;
}

export function calculateStreakFromHistory(history = [], freezeDates = []) {
    const dates = new Set();
    const today = dayKey();
    for (const h of history || []) {
        const completed = new Date(h.completedAt?.seconds ? h.completedAt.seconds * 1000 : h.completedAt);
        const date = h.date || (Number.isFinite(completed.getTime()) && dayKey(completed));
        if (date && date <= today) dates.add(date);
    }
    let next = today;
    let streak = 0;
    for (const date of [...dates].sort().reverse()) {
        if (!daysExcused(date, next, freezeDates)) break;
        streak++;
        next = date;
    }
    return streak;
}
