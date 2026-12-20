import { test } from "node:test";
import assert from "node:assert/strict";
import { coachReply } from "../src/utils/coach.js";

const bench = { name: "Barbell Bench Press", restTimeSec: 180, sets: 5, repRange: "5·5·6·8·10", tips: ["Keep your feet planted."] };
const days = [
    { day: 1, dayName: "Monday", target: "Chest + Triceps", exercises: [bench] },
    { day: 2, dayName: "Tuesday", target: "Back", exercises: [
        { name: "Bench Supported Single Arm Cable Lat Pulldown", unilateral: true, sets: 3, repRange: "8–12" },
        { name: "Dead Hang", type: "timer", activeTimeSec: 40, sets: 2 },
    ] },
];
const context = {
    today: "2026-03-02", days, readiness: 81, streak: 4,
    records: { [bench.name]: { bestFreeWeight: { weightKg: 70, reps: 6 } }, "Dead Hang": { bestTimedDurationSec: { durationSec: 55 } } },
    sessions: [{ date: "2026-02-28", target: "Chest", exercises: [
        { name: bench.name, loggedSets: [{ weightKg: 60, reps: 5, completed: true }, { weightKg: 90, reps: 1, skipped: true }] },
    ] }],
    command: { headline: "READY", reasons: ["Check-in recorded."], supportingMetrics: { chronicLoad: 900, acwr: 1.1 } },
    trends: { topProgressingMovements: [{ exerciseName: bench.name, slopePerWeek: 1.2, metricUnit: "kg" }] },
    weekly: { volume: { totalWorkingSets: 5 }, performance: { newPRCount: 1 }, nextWeekFocus: "Check your training log." },
};
const ask = (question, overrides = {}, messages = []) => coachReply(question, messages, { ...context, ...overrides });

test("starter questions use the local program, check-in and analytics", () => {
    for (const [question, expected] of [
        ["What’s my workout today?", /Monday · Chest .*Triceps/],
        ["Show my last workout", /Feb 28/],
        ["What should I focus on this week?", /5 working sets · 1 new record/],
        ["Should I push for a PR today?", /previous performance/],
        ["Why did the app recommend this?", /Check-in recorded/],
        ["Which exercises are progressing fastest?", /1.2 kg per week/],
        ["How is my recovery & ACWR?", /1.10/],
    ]) assert.match(ask(question), expected, question);
});

test("schedule handles relative dates, rest, adjusted sets and protected days", () => {
    assert.match(ask("tomorrow"), /Tuesday · Back/);
    assert.match(ask("day 2"), /each side/);
    assert.match(ask("what about sunday"), /No training session/);
    assert.match(ask("Dead hang form"), /2 sets · 40s/);
    assert.match(ask("bench press sets", { days: [{ exercises: [{ ...bench, sets: 2, repRange: "8" }] }] }), /2 sets · 8 reps/);
    const onBreak = { freezes: [context.today] };
    assert.match(ask("today plan", onBreak), /Streak protected/);
    assert.match(ask("Should I push for a PR today?", onBreak), /protected day/);
    assert.match(ask("How can I freeze my streak?", onBreak), /start date/);
});

test("keeps previous session, yesterday, personal records and trends separate", () => {
    const previous = ask("What was my last bench press?");
    assert.match(previous, /60 kg × 5 reps/);
    assert.doesNotMatch(previous, /90 kg/);
    assert.match(ask("What did I do yesterday?"), /No workout logged yesterday/);
    assert.match(ask("my bench PR"), /70 kg × 6 reps/);
    assert.match(ask("Show my PRs"), /Dead Hang · 55s/);
    assert.match(ask("my bench PR", { unit: "lbs" }), /154.3 lbs/);
    assert.match(ask("how many sets?", {}, [{ role: "user", content: "bench press form" }]), /5 sets/);
    assert.match(ask("weekly recap", { sessions: [{ date: "2026-02-23" }] }), /0 sessions/);
});

test("exercise questions work without analytics, missing records are explicit and symptoms bypass exercise tips", () => {
    const minimal = q => coachReply(q, [], { days, get command() { throw Error("unexpected analytics call"); } });
    assert.match(minimal("bench press form"), /feet planted/);
    assert.match(minimal("bench press pr"), /No personal record/);
    assert.match(minimal("my shoulder hurts on bench press"), /healthcare professional/);
    assert.match(minimal("write a song"), /I can check your plan/);
});
