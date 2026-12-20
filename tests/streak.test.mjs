import { test } from "node:test";
import assert from "node:assert/strict";
import {
    dayKey, shiftDay, updateFreezeLog, streakAfterWorkout, daysExcused,
    calculateStreakFromHistory, freezeSummary,
} from "../src/utils/streak.js";

test("one day, a four-day exam break, overlapping edits and partial cancellation", () => {
    const today = dayKey();
    const tomorrow = shiftDay(today, 1);
    const one = updateFreezeLog([], today, 1, "Rest & Recovery");
    assert.equal(freezeSummary(one), "Protected today");
    const week = updateFreezeLog(one, tomorrow, 4, "Exams", "Finals");
    assert.equal(week.length, 5);
    assert.equal(week[0].date, shiftDay(today, 4));
    assert.equal(week[0].note, "Finals");
    assert.match(freezeSummary(week), /Protected through/);
    const edited = updateFreezeLog(week, tomorrow, 2, "Travel");
    assert.equal(edited.length, 5);
    assert.equal(edited[3].reason, "Travel");
    assert.equal(edited[1].reason, "Exams");
    const remaining = updateFreezeLog(edited, today, 3, "", "", true);
    assert.deepEqual(remaining.map(f => f.date), [shiftDay(today, 4), shiftDay(today, 3)]);
    assert.match(freezeSummary(remaining), /Scheduled for/);
    assert.throws(() => updateFreezeLog([], shiftDay(today, -1), 2));
    assert.throws(() => updateFreezeLog([], today, 0));
});

test("only a workout adds a day, including on protected dates", () => {
    const dates = ["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"];
    assert.equal(streakAfterWorkout(31, "2026-12-28", "2027-01-02", dates), 32);
    assert.equal(streakAfterWorkout(31, "2026-12-28", "2026-12-31", dates), 32);
    assert.equal(streakAfterWorkout(32, "2026-12-31", "2026-12-31", dates), 32);
    assert.equal(streakAfterWorkout(31, "2026-12-27", "2027-01-02", dates), 1);
    assert.equal(daysExcused("2027-01-02", "2027-01-04"), true); // Sunday
    assert.equal(daysExcused("2027-01-02", "2027-01-05", ["2027-01-06"]), false);
});

test("manual logs use every freeze and count distinct workout dates", () => {
    const today = dayKey();
    const dates = [1, 2, 3, 4].map(offset => shiftDay(today, -offset));
    const history = [{ date: today }, { date: today }, { date: shiftDay(today, -5) }];
    assert.equal(calculateStreakFromHistory(history, dates), 2);
    assert.equal(calculateStreakFromHistory(history, dates.slice(0, 2)), 1);
    assert.equal(calculateStreakFromHistory([], dates), 0);
});

test("calendar arithmetic crosses DST, leap days and year boundaries", () => {
    assert.equal(shiftDay("2026-03-07", 2), "2026-03-09");
    assert.equal(shiftDay("2026-10-31", 2), "2026-11-02");
    assert.equal(shiftDay("2028-02-28", 1), "2028-02-29");
    assert.equal(shiftDay("2026-12-31", 1), "2027-01-01");
    assert.equal(dayKey(new Date(2026, 11, 31, 0, 5)), "2026-12-31");
});
