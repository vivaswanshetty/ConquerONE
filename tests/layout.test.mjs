import { test } from "node:test";
import assert from "node:assert/strict";
import { gridRows } from "../src/utils/layout.js";

test("sets use the space inside a card and stay balanced", () => {
    assert.deepEqual(gridRows(278, 3, 66, 4, 8, 1), [3]);
    assert.deepEqual(gridRows(278, 4, 66, 4, 8, 1), [2, 2]);
    assert.deepEqual(gridRows(278, 5, 66, 4, 8, 1), [3, 2]);
    assert.deepEqual(gridRows(332, 4, 66, 4, 8, 1), [4]);
    assert.deepEqual(gridRows(278, 4, 66, 4, 8, 1.9), [2, 2]);
    assert.deepEqual(gridRows(260, 4, 75, 4, 10, 1), [2, 2]);
    assert.deepEqual(gridRows(130, 2, 100, 2, 8, 1.5), [1, 1]);
    assert.deepEqual(gridRows(0, 0, 66, 3, 8, 1), []);
});

test("grids keep all items and reserve gaps at different widths and font scales", () => {
    for (const width of [180, 242.5, 280, 302, 330, 365, 440, 760]) {
        for (const fontScale of [0.85, 1, 1.15, 1.5, 2]) {
            for (const count of [1, 2, 3, 4, 5, 6, 7, 11]) {
                const rows = gridRows(width, count, 80, 4, 8, fontScale);
                assert.equal(rows.reduce((sum, n) => sum + n, 0), count);
                assert.ok(Math.max(...rows) - Math.min(...rows) <= 1);
                for (const n of rows) {
                    assert.ok(n >= 1 && n <= 4);
                    assert.ok(n === 1 || n * 80 * Math.max(1, fontScale) + (n - 1) * 8 <= width);
                }
            }
        }
    }
});
