import ResponsiveGrid from "./ResponsiveGrid";
import React, { useEffect, useState } from "react";
import {
    Modal, View, Text, StyleSheet, TouchableOpacity, TextInput,
    KeyboardAvoidingView, Platform, ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { COLORS, FAMILY } from "../utils/theme";
import { dayKey, shiftDay, formatDay } from "../utils/streak";
import { applyStreakFreeze, withdrawStreakFreeze } from "../utils/storage";

const reasons = [
    ["Rest & Recovery", "battery-charging-outline"], ["Exams", "school-outline"],
    ["Sick / Unwell", "medkit-outline"], ["Injury / Rehab", "bandage-outline"],
    ["Work / Long Hours", "briefcase-outline"], ["Travel & Transit", "airplane-outline"],
    ["Personal / Family", "heart-outline"], ["Other Reason", "create-outline"],
];
const ice = "#98D5FF";

function Stepper({ label, value, onChange, minimum }) {
    return (
        <View style={s.step}>
            <Text style={s.label}>{label}</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Decrease ${label}`}
                disabled={minimum} onPress={() => onChange(-1)} style={s.icon}>
                <Ionicons name="remove" size={18} color={minimum ? "#485260" : ice} />
            </TouchableOpacity>
            <Text adjustsFontSizeToFit numberOfLines={1} style={s.value}>{value}</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Increase ${label}`}
                onPress={() => onChange(1)} style={s.icon}>
                <Ionicons name="add" size={18} color={ice} />
            </TouchableOpacity>
        </View>
    );
}

export default function StreakFreezeModal({ visible, onClose, onSaved, freezeLog, currentStreak }) {
    const [start, setStart] = useState(dayKey);
    const [days, setDays] = useState(1);
    const [reason, setReason] = useState(reasons[0][0]);
    const [note, setNote] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const today = dayKey();
    const end = shiftDay(start, days - 1);
    const upcoming = freezeLog.filter(f => f.date >= today).slice().sort((a, b) => a.date.localeCompare(b.date));
    const covered = upcoming.filter(f => f.date >= start && f.date <= end).length;
    const range = days === 1 ? formatDay(start) : `${formatDay(start)} – ${formatDay(end)}`;

    const selectStart = date => {
        setStart(date);
        setError("");
        const entry = freezeLog.find(f => f.date === date);
        if (entry) {
            const preset = reasons.some(([label]) => label === entry.reason);
            setReason(preset ? entry.reason : "Other Reason");
            setNote(preset ? entry.note || "" : entry.reason);
        }
    };

    useEffect(() => {
        if (visible) {
            setDays(1);
            setNote("");
            setReason(reasons[0][0]);
            selectStart(dayKey());
        }
    }, [visible]);

    async function submit(remove) {
        if (busy) return;
        setBusy(true);
        const custom = reason === "Other Reason" && note.trim();
        const saved = remove
            ? await withdrawStreakFreeze(start, days)
            : await applyStreakFreeze(custom || reason, custom ? "" : note.trim(), start, days);
        setBusy(false);
        if (!saved) {
            setError("Couldn’t save. Check the dates and try again.");
            return;
        }
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        onSaved();
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={busy ? undefined : onClose}>
            <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <TouchableOpacity style={StyleSheet.absoluteFill} disabled={busy} onPress={onClose} />
                <View style={s.card}>
                    <LinearGradient colors={["#193048", "#10151D", "#101116"]} locations={[0, 0.38, 1]} style={StyleSheet.absoluteFill} />
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
                        <View style={s.row}>
                            <Ionicons name="snow" color={ice} size={26} />
                            <Text style={[s.label, { color: ice }]}>STREAK SHIELD  /  {currentStreak}D</Text>
                            <TouchableOpacity accessibilityLabel="Close" onPress={onClose} disabled={busy} style={s.icon}>
                                <Ionicons name="close" size={21} color="#fff" />
                            </TouchableOpacity>
                        </View>
                        <Text style={s.title}>Plan a break</Text>
                        <Text style={s.copy}>Your streak holds on protected days. Workouts still count if you train.</Text>

                        {!!upcoming.length && (
                            <>
                                <Text style={s.caption}>PROTECTED DATES · TAP TO MANAGE</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                                    {upcoming.map(f => (
                                        <TouchableOpacity key={f.date} style={[s.chip, start === f.date && s.selected]}
                                            onPress={() => { selectStart(f.date); setDays(1); }}>
                                            <Text style={s.chipText}>{formatDay(f.date)}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </>
                        )}
                        <View style={s.panel}>
                            <Stepper label="Starts" value={start === today ? "Today" : formatDay(start)}
                                minimum={start <= today} onChange={n => selectStart(shiftDay(start, n))} />
                            <View style={s.rule} />
                            <Stepper label="Length" value={days === 1 ? "1 day" : days + " days"}
                                minimum={days === 1} onChange={n => setDays(d => Math.max(1, d + n))} />
                        </View>
                        <View style={s.row}>
                            {[1, 3, 4, 7].map(n => (
                                <TouchableOpacity key={n} accessibilityRole="button" accessibilityState={{ selected: days === n }}
                                    onPress={() => setDays(n)} style={[s.chip, { flex: 1 }, days === n && s.selected]}>
                                    <Text numberOfLines={1} adjustsFontSizeToFit style={s.chipText}>{n === 1 ? "1 day" : n + " days"}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <Text style={s.caption}>REASON</Text>
                        <ResponsiveGrid minimum={123} columns={2}>
                            {reasons.map(([label, icon]) => (
                                <TouchableOpacity key={label} accessibilityRole="button" accessibilityState={{ selected: label === reason }}
                                    style={[s.chip, s.reason, label === reason && s.selected]}
                                    onPress={() => setReason(label)}>
                                    <Ionicons name={icon} color={label === reason ? ice : COLORS.textSub} size={16} />
                                    <Text style={[s.chipText, { flexShrink: 1 }]}>{label}</Text>
                                </TouchableOpacity>
                            ))}
                        </ResponsiveGrid>
                        <TextInput value={note} onChangeText={setNote} style={s.input} maxLength={160}
                            placeholder={reason === "Other Reason" ? "Your reason" : "Optional note"} placeholderTextColor="#8795A9" />
                        {!!covered && <Text style={s.copy}>Saving replaces the reason on {covered} protected {covered === 1 ? "date" : "dates"} in this range.</Text>}
                        {!!error && <Text accessibilityRole="alert" style={{ color: "#FF9292" }}>{error}</Text>}
                        <TouchableOpacity disabled={busy} accessibilityRole="button" style={s.primary} onPress={() => submit(false)}>
                            <Text style={s.action}>{busy ? "Saving…" : (covered === days ? "Update" : "Freeze") + "  ·  " + range}</Text>
                        </TouchableOpacity>
                        {!!covered && (
                            <TouchableOpacity disabled={busy} style={s.cancel} onPress={() => submit(true)}>
                                <Text style={[s.action, { color: "#FFA49B" }]}>Unfreeze {range}</Text>
                            </TouchableOpacity>
                        )}
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const s = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: "#030509CF", alignItems: "center", justifyContent: "center", padding: 14 },
    card: { width: "100%", maxWidth: 460, maxHeight: "90%", borderRadius: 26, overflow: "hidden", borderColor: "#37516B", borderWidth: 1 },
    content: { padding: 18, gap: 10 },
    row: { flexDirection: "row", alignItems: "center", gap: 8 },
    title: { color: "#fff", fontFamily: FAMILY.accent2, fontSize: 32 },
    copy: { color: "#BAC6D5", fontFamily: FAMILY.body, fontSize: 13, lineHeight: 19 },
    caption: { fontFamily: FAMILY.monoBold, letterSpacing: 1, fontSize: 10, color: ice, marginTop: 6 },
    label: { flex: 1, color: "#C7D1DE", fontFamily: FAMILY.bold, fontSize: 13 },
    panel: { backgroundColor: "#080F1988", borderRadius: 16, paddingHorizontal: 12, marginTop: 4 },
    step: { flexDirection: "row", alignItems: "center", minHeight: 50 },
    rule: { height: 1, backgroundColor: "#FFFFFF15" },
    value: { fontFamily: FAMILY.sans, fontSize: 14, color: "#fff", textAlign: "center", maxWidth: 106, flexShrink: 1, minWidth: 80 },
    icon: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },

    chip: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, minHeight: 40, paddingHorizontal: 7, paddingVertical: 6, borderWidth: 1, borderColor: "#FFFFFF18", backgroundColor: "#FFFFFF06" },
    reason: { justifyContent: "flex-start", paddingLeft: 10 },
    chipText: { color: "#E4EAF2", fontFamily: FAMILY.sans, fontSize: 12 },
    selected: { borderColor: "#7BC6FF", backgroundColor: "#28517B88" },
    input: { borderRadius: 12, backgroundColor: "#080B11", color: "#fff", fontFamily: FAMILY.body, fontSize: 14, padding: 13, minHeight: 46 },
    primary: { backgroundColor: ice, borderRadius: 15, padding: 16, alignItems: "center", marginTop: 4 },
    action: { color: "#0A2139", fontFamily: FAMILY.bold, fontSize: 15, textAlign: "center" },
    cancel: { minHeight: 42, justifyContent: "center" },
});
