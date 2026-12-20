import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { STANDARDIZED_MUSCLE_GROUPS as groups, EXERCISE_CATALOG } from "../data/workoutData";
import { dayKey, formatDay } from "../utils/streak";
import { latestMuscleWork } from "../utils/recovery";
import { COLORS, FAMILY } from "../utils/theme";

const key = ["Today", "Yesterday", "2+ days", "No log"];
const colors = ["#FF675C", "#F4B766", "#52C6B7", "#454B57"];
const color = entry => colors[entry ? Math.min(entry.days, 2) : 3];

// Right half of each figure, reflected around the spine.
const base = {
    head: "M0 3 Q13 3 11 18 L9 26 5 31 0 33Z M0 34 L6 32 8 36 22 41 0 47Z",
    hand: "M51 124 L60 122 66 132 65 145 60 148 57 137 53 141 52 138 54 132Z",
    foot: "M11 239 L20 239 23 246 31 253 Q32 257 27 257 L11 256 9 250Z",
    knee: "M9 182 L25 182 23 196 10 196Z",
};
const shared = {
    Shoulders: "M22 41 Q40 39 43 55 L44 67 32 60Z",
    Forearms: "M34 91 L46 85 Q53 89 55 104 L60 122 51 125 Q39 108 34 91Z",
    Calves: "M10 194 L23 194 Q29 206 23 220 L20 239 11 239 10 224 Q3 214 10 194Z",
};
const front = {
    ...shared,
    Chest: "M1 47 L21 42 Q29 49 31 61 L24 71 Q11 76 1 70Z",
    Biceps: "M32 62 L44 69 46 84 35 90 Q28 78 32 62Z",
    Core: "M1 72 Q13 77 25 72 L20 100 24 116 1 134Z M1 88 H16 L24 78 M1 102 H14 L21 95 M1 116 H12 L21 107",
    Quads: "M1 136 L24 118 Q32 148 25 175 L24 184 10 187 Q2 169 1 136Z M22 129 Q13 151 16 174",
};
const back = {
    ...shared,
    Back: "M0 46 L21 41 31 62 21 96 23 114 0 121Z M0 71 L20 48 M0 96 L24 73",
    Triceps: "M32 62 L44 69 46 84 35 90 Q28 78 32 62Z",
    Glutes: "M1 122 L23 115 Q30 127 26 143 Q17 151 1 142Z",
    Hamstrings: "M2 145 Q16 153 27 145 L24 184 10 188 Q3 169 2 145Z M16 150 L13 177",
};

function Figure({ x, regions, data, selected, select }) {
    return (
        <G transform={`translate(${x} 0)`}>
            {[-1, 1].map(side => (
                <G key={side} transform={`scale(${side} 1)`}>
                    {Object.entries(base).map(([id, d]) => <Path key={id} d={d} fill="#2A2D35" />)}
                    {Object.entries(regions).map(([group, d]) => (
                        <Path key={group} d={d} fill={color(data[group])}
                            stroke={selected === group ? "#FFF" : "#141519"} strokeWidth={selected === group ? 2 : 1.2}
                            strokeLinejoin="round" onPress={() => select(group)} />
                    ))}
                </G>
            ))}
        </G>
    );
}

export default function RecoveryMap({ history }) {
    const today = dayKey();
    const data = useMemo(() => latestMuscleWork(history, EXERCISE_CATALOG, groups, today), [history, today]);
    const [choice, select] = useState(null);
    const selected = choice || Object.keys(data).sort((a, b) => data[a].days - data[b].days)[0] || groups[0];
    const entry = data[selected];
    const props = { data, selected, select };
    return (
        <View style={styles.page}>
            <Text style={styles.title}>Muscle recovery</Text>
            <Text style={styles.copy}>Colors show time since your last logged sets. Tap a muscle to see what you trained.</Text>
            <View style={styles.card}>
                <View style={styles.row}>
                    {key.map((label, i) => (
                        <View style={styles.item} key={label}>
                            <View style={[styles.dot, { backgroundColor: colors[i] }]} />
                            <Text style={styles.label}>{label}</Text>
                        </View>
                    ))}
                </View>
                <Svg width="100%" height={266} viewBox="0 0 300 262">
                    <Figure x={74} regions={front} {...props} />
                    <Figure x={226} regions={back} {...props} />
                </Svg>
                <View accessibilityLiveRegion="polite" style={styles.detail}>
                    <Text style={styles.name}>{selected} · {entry ? (entry.days < 2 ? key[entry.days] : formatDay(entry.date)) : "No sets logged"}</Text>
                    <Text style={styles.copy}>{entry ? `${entry.sets} set${entry.sets === 1 ? "" : "s"} · ${entry.exercises.join(", ")}` : "Log a set for this muscle to see it here."}</Text>
                </View>
            </View>
            <View style={styles.row}>
                {groups.map(group => (
                    <TouchableOpacity key={group} accessibilityRole="button" accessibilityState={{ selected: group === selected }}
                        style={[styles.item, styles.chip, group === selected && { borderColor: "#EEE" }]} onPress={() => select(group)}>
                        <View style={[styles.dot, { backgroundColor: color(data[group]) }]} />
                        <Text style={styles.label}>{group}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    page: { padding: 16, gap: 12 },
    title: { fontFamily: FAMILY.bold, fontSize: 22, color: COLORS.text },
    name: { fontFamily: FAMILY.bold, fontSize: 17, color: COLORS.text },
    copy: { fontFamily: FAMILY.body, fontSize: 14, color: "#B1B6C2", lineHeight: 20 },
    card: { backgroundColor: COLORS.bgCard, padding: 14, borderRadius: 22, gap: 16 },
    row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 9 },
    item: { flexDirection: "row", alignItems: "center", gap: 5 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    detail: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: COLORS.border, paddingTop: 12, gap: 6 },
    chip: { borderRadius: 20, paddingHorizontal: 11, minHeight: 40, borderWidth: 1, borderColor: COLORS.border },
    label: { color: "#D8DBE3", fontSize: 12, fontFamily: FAMILY.medium },
});
