// Measure the grid's content box. Cards are frequently nested in padded sheets.
// Prefer complete rows for 4 or 6 items, and avoid a single orphan for 5 items.
export function gridRows(width, count, minimum, maxColumns, gap, fontScale) {
    if (count <= 0) return [];
    const capacity = Math.floor((width + gap) / (minimum * Math.max(1, fontScale) + gap));
    const columns = Math.max(1, Math.min(maxColumns, count, capacity));
    const rows = Math.ceil(count / columns);
    return Array.from({ length: rows }, (_, index) =>
        Math.floor(count / rows) + (index < count % rows ? 1 : 0));
}
