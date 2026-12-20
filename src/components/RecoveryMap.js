import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import MuscleFigures from "./MuscleFigures";
import { recoveryScale, statusFor } from "../data/muscleAnatomy";
import { STANDARDIZED_MUSCLE_GROUPS as groups, EXERCISE_CATALOG } from "../data/workoutData";
import { dayKey, formatDay } from "../utils/streak";
import { latestMuscleWork } from "../utils/recovery";
import { COLORS, FAMILY } from "../utils/theme";

export default function RecoveryMap({ history }) {
    const today = dayKey();
    const data = useMemo(() => latestMuscleWork(history, EXERCISE_CATALOG, groups, today), [history, today]);
    const [choice, select] = useState(null);
    const selected = choice || Object.keys(data).sort((a, b) => data[a].days - data[b].days)[0] || groups[0];
    const entry = data[selected];
    const status = statusFor(entry);
    return (
        <View style={styles.page}>
            <Text style={styles.title}>Muscle recovery</Text>
            <Text style={styles.copy}>Tap a muscle to see your last session. Colors show how recently you trained it.</Text>
            <View style={styles.card}>
                <View style={styles.row}>
                    {recoveryScale.map(({ label, color }) => (
                        <View style={styles.item} key={label}>
                            <View style={[styles.dot, { backgroundColor: color }]} />
                            <Text style={styles.label}>{label}</Text>
                        </View>
                    ))}
                </View>
                <MuscleFigures data={data} selected={selected} select={select} />
                <View accessibilityLiveRegion="polite" style={styles.detail}>
                    <Text style={styles.name}>{selected} · {entry ? (entry.days < 2 ? status.label : formatDay(entry.date)) : "No sets logged"}</Text>
                    <Text style={styles.copy}>{entry ? `${entry.sets} set${entry.sets === 1 ? "" : "s"} · ${entry.exercises.join(", ")}` : "Log a set for this muscle to see it here."}</Text>
                </View>
            </View>
            <View style={styles.row}>
                {groups.map(group => (
                    <TouchableOpacity key={group} accessibilityRole="button" accessibilityState={{ selected: group === selected }}
                        style={[styles.item, styles.chip, group === selected && { borderColor: status.color, backgroundColor: status.color + "17" }]} onPress={() => select(group)}>
                        <View style={[styles.dot, { backgroundColor: statusFor(data[group]).color }]} />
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
    card: { backgroundColor: COLORS.bgCard, padding: 14, borderRadius: 22, gap: 14, borderWidth: 1, borderColor: COLORS.border },
    row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 9 },
    item: { flexDirection: "row", alignItems: "center", gap: 5 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    detail: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: COLORS.border, paddingTop: 12, gap: 6 },
    chip: { borderRadius: 20, paddingHorizontal: 11, minHeight: 40, borderWidth: 1, borderColor: COLORS.border },
    label: { color: "#D8DBE3", fontSize: 12, fontFamily: FAMILY.medium },
});
