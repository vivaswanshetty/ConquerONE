import { WORKOUT_PLAN } from "../data/workoutData";
import {
    getWorkoutHistoryLocal, getBodyStatsLocal, getDailyReadinessLocal, getMemCacheSnapshot,
    getPRRecordsLocal, getActiveProgramLocal, getLatestUserBodyweightLocal,
    getProgramVersionsLocal, getStreakFreezeLogLocal,
} from "./storage";
import {
    getDailyAthleteCommand, getWeeklyAthleteRecap, getAthletePredictiveSummary,
    getReadinessScore, getMissedWorkoutAdvisory,
} from "./analytics";
import { calculateStreakFromHistory, dayKey } from "./streak";
import { coachReply } from "./coach";
import { getSettings } from "./settings";

function sessionDate(session) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(session?.date)) return session.date;
    const time = session?.completedAt || session?.date;
    if (!time) return null;
    const date = new Date(time.seconds != null ? time.seconds * 1000 : time);
    return Number.isFinite(+date) ? dayKey(date) : null;
}

// Keep chat usable during a cloud outage. A missing local data source only
// affects the answers that need it.
async function readLocal(read, fallback) {
    try { return (await read()) ?? fallback; }
    catch { return fallback; }
}

export async function askCoach(message, conversation) {
    const [history, bodyStats, readinessLogs, prRecords, program, programVersions,
        latestBodyweight, log, settings] = await Promise.all([
        readLocal(getWorkoutHistoryLocal, []), readLocal(getBodyStatsLocal, []),
        readLocal(() => getDailyReadinessLocal(28), []), readLocal(getPRRecordsLocal, {}),
        readLocal(getActiveProgramLocal, null), readLocal(getProgramVersionsLocal, []),
        readLocal(getLatestUserBodyweightLocal, null), readLocal(getStreakFreezeLogLocal, []),
        readLocal(getSettings, {}),
    ]);
    const targetDate = new Date();
    const today = dayKey(targetDate);
    const days = Array.isArray(program?.days) && program.days.length ? program.days : WORKOUT_PLAN;
    const workouts = (Array.isArray(history) ? history : [])
        .map(session => ({ ...session, date: sessionDate(session) }))
        .filter(session => session.date && session.date <= today)
        .sort((a, b) => b.date.localeCompare(a.date));
    const checkIn = Array.isArray(readinessLogs) && readinessLogs.find(entry => entry?.date === today);
    const freezes = Array.isArray(log) ? log.filter(entry => entry?.date) : [];
    const freezeDates = freezes.map(entry => entry.date);
    const streak = getMemCacheSnapshot().streak ?? calculateStreakFromHistory(workouts, freezeDates);
    const data = { workouts, bodyStats, readinessLogs, prRecords, activeProgram: program, programVersions, latestBodyweight, targetDate };

    // Only run the analysis needed by the selected topic. Old or incomplete
    // logs must not prevent exercise, schedule or streak lookups.
    return coachReply(message, conversation, {
        today, days, sessions: workouts, records: prRecords, latestBodyweight, streak, unit: settings.weightUnit,
        freezes: freezeDates,
        readiness: checkIn ? checkIn.score ?? getReadinessScore(checkIn).score : null,
        get command() {
            const missed = getMissedWorkoutAdvisory(program, workouts, targetDate, readinessLogs, freezes);
            return getDailyAthleteCommand({ ...data, missedWorkoutState: missed?.hasMissedWorkout ? missed : null });
        },
        get weekly() { return getWeeklyAthleteRecap(data); },
        get trends() {
            return getAthletePredictiveSummary(program, workouts, bodyStats, readinessLogs, prRecords, latestBodyweight);
        },
    });
}
