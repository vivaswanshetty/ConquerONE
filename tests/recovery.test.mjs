import { test } from "node:test";
import assert from "node:assert/strict";
import { latestMuscleWork } from "../src/utils/recovery.js";
import { anterior, posterior, recoveryScale, statusFor } from "../src/data/muscleAnatomy.js";

const catalog = new Map([["row", { muscleGroup: "Back" }], ["plank", { muscleGroup: "Core" }]]);
const summarize = history => latestMuscleWork(history, catalog, ["Back", "Core", "Chest"], "2026-03-09");
const row = { name: "Row", loggedSets: [{ reps: 10 }, { completed: false }, { skipped: true, reps: 2 }] };

test("only the latest training date counts, including multiple sessions and unilateral work", () => {
    const data = summarize([
        { date: "2026-03-08", exercises: [row, row] },
        { date: "2026-03-06", exercises: [row] },
        { date: "2026-03-08", exercises: [{ name: "Custom", muscleGroup: "BACK", logs: [{ completed: true }] }] },
        { date: "2026-03-09", exercises: [{ name: "Plank", logs: [{ durationSec: 30 }] }] },
    ]);
    assert.deepEqual(data.Back, { date: "2026-03-08", days: 1, sets: 3, exercises: ["Row", "Custom"] });
    assert.equal(data.Core.days, 0);
    assert.equal(data.Core.sets, 1);
    assert.equal(data.Chest, undefined);
});

test("no activity inferred from the schedule, unknown exercises, future or incomplete logs", () => {
    assert.deepEqual(summarize([
        { date: "2026-03-09", exercises: [
            { name: "Row", sets: 3 }, { name: "Row", loggedSets: [{ reps: 10, completed: false }, { skipped: true }, {}] },
            { ...row, name: "unclassified" }, { ...row, skipped: true },
        ] },
        { date: "2026-03-10", exercises: [row] }, { exercises: [row] },
    ]), {});
});

test("timestamps use the local calendar across the daylight saving change", () => {
    const seconds = new Date(2026, 2, 7, 23, 59).getTime() / 1000;
    assert.equal(summarize([{ completedAt: { seconds }, exercises: [row] }]).Back.days, 2);
});

test("the front and back maps cover all eleven selectable muscle groups", () => {
    assert.deepEqual(Object.keys(anterior).sort(),
        ["Biceps", "Calves", "Chest", "Core", "Forearms", "Quads", "Shoulders"]);
    assert.deepEqual(Object.keys(posterior).sort(),
        ["Back", "Calves", "Forearms", "Glutes", "Hamstrings", "Shoulders", "Triceps"]);
    for (const side of [anterior, posterior]) {
        for (const region of Object.values(side)) {
            assert.match(region.outline, /^M[^M]+Z$/);
        }
    }
});

test("each figure and the legend use the same four activity states", () => {
    assert.equal(statusFor({ days: 0 }).label, "Today");
    assert.equal(statusFor({ days: 1 }).label, "Yesterday");
    assert.equal(statusFor({ days: 2 }).label, "2+ days");
    assert.equal(statusFor({ days: 42 }), statusFor({ days: 2 }));
    assert.equal(statusFor(undefined).label, "No log");
    assert.equal(new Set(recoveryScale.map(entry => entry.color)).size, 4);
});
