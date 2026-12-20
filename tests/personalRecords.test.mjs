import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRecord, mergeRecord, formatRecord } from "../src/utils/personalRecords.js";

const set = (weightKg, reps, loadType = "free_weight") => ({ weightKg, reps, loadType, date: "2026-12-20" });

test("first valid set is a silent baseline, only a strict improvement celebrates", () => {
    const baseline = compareRecord(null, set(60, 10), "free_weight");
    assert.equal(baseline.changed, true);
    assert.equal(baseline.isNewPR, false);
    const previous = Object.freeze(baseline.next);
    for (const [kg, reps, expected] of [[60, 10, false], [60, 9, false], [50, 15, false], [60, 11, true], [65, 5, true]]) {
        const result = compareRecord(previous, set(kg, reps), "free_weight");
        assert.equal(result.isNewPR, expected);
        assert.equal(compareRecord(result.next, set(kg, reps), "free_weight").isNewPR, false);
    }
    assert.equal(previous.bestFreeWeight.reps, 10);
});

test("legacy cloud or typed-only records cannot trigger repeat PRs", () => {
    for (const type of ["machine", "free_weight"]) {
        const flat = { weightKg: 75, reps: 8, date: "2026-10-01" };
        const typed = { [type === "machine" ? "bestMachine" : "bestFreeWeight"]: flat };
        for (const prev of [flat, typed, { ...typed, weightKg: 40, reps: 8 }]) {
            assert.equal(compareRecord(prev, set(40, 12, type), type).isNewPR, false);
            assert.equal(compareRecord(prev, set(75, 8, type), type).isNewPR, false);
            assert.equal(compareRecord(prev, set(75, 9, type), type).isNewPR, true);
        }
    }
});

test("lower sets cannot replace an older best during a refresh", () => {
    const local = compareRecord(null, set(80, 4), "free_weight").next;
    const stale = { weightKg: 70, reps: 10 };
    for (const merged of [mergeRecord(local, stale, "free_weight"), mergeRecord(stale, local, "free_weight")]) {
        assert.equal(merged.bestFreeWeight.weightKg, 80);
        assert.equal(merged.weightKg, 80);
        assert.equal(compareRecord(merged, set(75, 10), "free_weight").isNewPR, false);
    }
});

test("rep, added weight, assistance and time records are independent", () => {
    let best;
    const apply = (kg, reps, mode) => {
        const result = compareRecord(best, set(kg, reps, mode), "bodyweight");
        best = result.next;
        return result.isNewPR;
    };
    assert.equal(apply(0, 10, "bodyweight"), false);
    assert.equal(apply(5, 6, "weighted_bodyweight"), false);
    assert.equal(apply(10, 6, "weighted_bodyweight"), true);
    assert.equal(apply(0, 11, "bodyweight"), true);
    assert.equal(apply(25, 10, "assisted_bodyweight"), false);
    assert.equal(apply(30, 12, "assisted_bodyweight"), false);
    assert.equal(apply(20, 8, "assisted_bodyweight"), true);
    assert.equal(best.bestWeightedBW.addedWeightKg, 10);
    assert.equal(best.bestBodyweightReps.reps, 11);
    assert.equal(best.bestAssisted.weightKg, 20);
    assert.equal(best.weightKg, 10);
    const timed = { reps: 45, weightKg: 0 };
    assert.equal(compareRecord(timed, { durationSec: 45, reps: 90 }, "timed").isNewPR, false);
    assert.equal(compareRecord(timed, { durationSec: 46 }, "timed").isNewPR, true);
});

test("skips, empty logs and invalid numbers never earn records or stored baselines", () => {
    for (const s of [set(100, 0), set(-1, 6), set(0, 12), set(Infinity, 1), { ...set(100, 8), skipped: true }, { ...set(100, 8), completed: false }]) {
        assert.equal(compareRecord(null, s, "free_weight").changed, false);
    }
    assert.equal(compareRecord(null, { durationSec: 0 }, "timed").changed, false);
});

test("completed history repairs a missing max and ignores placeholders", () => {
    const history = [{ date: "2026-11-01", exercises: [
        { name: "Chest Row", logs: [{ weight: "85", reps: "8" }, { ...set(105, 8), skipped: true }] },
        { name: "Squat", loggedSets: [set(120, 6)] },
    ] }];
    const result = compareRecord(set(40, 10), set(60, 8), "free_weight", history, "chest row");
    assert.equal(result.isNewPR, false);
    assert.equal(result.next.weightKg, 85);
    assert.equal(compareRecord(result.next, set(90, 6), "free_weight", history, "Chest Row").isNewPR, true);
});

test("record summaries distinguish holds, assisted sets and added weight", () => {
    assert.equal(formatRecord({ durationSec: 45, reps: 45 }), "45s");
    assert.equal(formatRecord(set(0, 10, "bodyweight")), "10 reps");
    assert.equal(formatRecord(set(5, 1, "weighted_bodyweight")), "+5 kg · 1 rep");
    assert.equal(formatRecord(set(10, 4, "assisted_bodyweight")), "10 kg assist · 4 reps");
});
