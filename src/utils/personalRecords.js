// Each mode has its own comparison. The top-level weight/reps fields are a
// compatibility view for old app versions, never a second way to earn a PR.
const fields = {
    free_weight: "bestFreeWeight",
    machine: "bestMachine",
    bodyweight: "bestBodyweightReps",
    weighted_bodyweight: "bestWeightedBW",
    assisted_bodyweight: "bestAssisted",
    timed: "bestTimedDurationSec",
};

function candidate(raw, category) {
    if (!raw || raw.completed === false || raw.skipped) return null;
    const kg = Number(raw.weightKg ?? raw.addedWeightKg ?? raw.weight ?? 0);
    const reps = Number(raw.reps ?? 0);
    const mode = raw.loadType || (category === "bodyweight" && kg > 0 ? "weighted_bodyweight" : category);
    const date = raw.date ?? null;
    if (mode === "timed") {
        const durationSec = Number(raw.durationSec ?? reps);
        return durationSec > 0 && Number.isFinite(durationSec) ? { mode, value: { durationSec, date } } : null;
    }
    if (!Number.isInteger(reps) || reps <= 0 || !Number.isFinite(kg) || kg < 0) return null;
    const bodyweightKg = raw.bodyweightKg ?? null;
    if (mode === "bodyweight") return { mode, value: { reps, bodyweightKg, date } };
    if (kg <= 0) return null;
    if (mode === "weighted_bodyweight") {
        const totalSystemLoadKg = raw.totalSystemLoadKg ?? (bodyweightKg > 0 ? bodyweightKg + kg : null);
        return { mode, value: { addedWeightKg: kg, reps, totalSystemLoadKg, date } };
    }
    if (mode === "assisted_bodyweight") return { mode, value: { weightKg: kg, reps, date } };
    if (mode !== "machine" && mode !== "free_weight") return null;
    const estimated1RM = reps <= 12 ? Number((kg * (1 + reps / 30)).toFixed(1)) : null;
    return { mode, value: { weightKg: kg, reps, estimated1RM, date } };
}

function improves(mode, current, best) {
    if (!best) return true;
    if (mode === "timed") return current.durationSec > best.durationSec;
    const load = current.addedWeightKg ?? current.weightKg ?? 0;
    const prior = best.addedWeightKg ?? best.weightKg ?? 0;
    if (load === prior) return current.reps > best.reps;
    return mode === "assisted_bodyweight" ? load < prior : load > prior;
}

function consider(record, entry) {
    if (!entry) return false;
    const { mode, value } = entry;
    const field = fields[mode];
    if (!improves(mode, value, record[field])) return false;
    record[field] = value;
    return true;
}

function project(record) {
    const main = record.bestWeightedBW || record.bestBodyweightReps || record.bestAssisted
        || record.bestTimedDurationSec || record.bestMachine || record.bestFreeWeight;
    if (!main) return record;
    record.weightKg = main.addedWeightKg ?? main.weightKg ?? 0;
    record.reps = main.durationSec ?? main.reps;
    record.date = main.date;
    record.loadType = Object.keys(fields).find(mode => record[fields[mode]] === main);
    return record;
}

// Reconcile both old flat Firestore records and current per-mode records.
// Return a new object so UI state and cached records never share mutations.
export function mergeRecord(local, remote, category) {
    const record = { ...remote, ...local, category };
    for (const field of Object.values(fields)) delete record[field];
    for (const source of [local, remote]) {
        if (!source) continue;
        for (const [mode, field] of Object.entries(fields)) {
            if (source[field]) consider(record, candidate({ ...source[field], loadType: mode }, category));
        }
        consider(record, candidate(source, category));
    }
    return project(record);
}

export function compareRecord(previous, sample, category, history = [], exerciseName = "") {
    const record = mergeRecord(previous, null, category);
    const entry = candidate(sample, category);
    if (!entry) return { isNewPR: false, changed: false, next: previous };
    // A prior app could lose typed bests on sync. Use completed history as a
    // lower bound, including manual logs, without replaying notifications.
    let repaired = false;
    const key = exerciseName.toLowerCase().trim();
    for (const workout of history) {
        if (!Array.isArray(workout?.exercises)) continue;
        for (const exercise of workout.exercises) {
            if (exercise?.skipped || (exercise?.name || exercise?.exerciseName || "").trim().toLowerCase() !== key) continue;
            const sets = exercise.loggedSets || exercise.logs;
            if (!Array.isArray(sets)) continue;
            for (const set of sets) {
                const historic = candidate({ ...set, date: workout.date || workout.completedAt }, category);
                if (consider(record, historic)) repaired = true;
            }
        }
    }
    const hadBest = !!record[fields[entry.mode]];
    const improved = consider(record, entry);
    return { isNewPR: hadBest && improved, changed: improved || repaired, next: project(record) };
}

export function formatRecord({ weightKg, loadType, durationSec, reps }) {
    if (durationSec) return `${durationSec}s`;
    const prefix = loadType === "weighted_bodyweight" ? "+" : "";
    const suffix = loadType === "assisted_bodyweight" ? " assist" : "";
    const load = weightKg > 0 && `${prefix}${weightKg} kg${suffix}`;
    return [load, reps > 0 && `${reps} ${reps === 1 ? "rep" : "reps"}`].filter(Boolean).join(" · ");
}
