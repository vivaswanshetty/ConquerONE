import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, FAMILY } from "../utils/theme";

export default function Disclosure({ title, icon, summary, children, defaultOpen = false, inset = 16 }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <View style={styles.section}>
            <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: open }}
                style={[styles.row, { marginHorizontal: inset }]} activeOpacity={0.72}
                onPress={() => setOpen(previous => !previous)}>
                <Ionicons name={icon} color="#BEC2CA" size={18} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{title}</Text>
                    {summary ? <Text numberOfLines={2} style={styles.summary}>{summary}</Text> : null}
                </View>
                <Ionicons name={open ? "chevron-up" : "chevron-down"} color={COLORS.textSub} size={16} />
            </TouchableOpacity>
            {open && <View style={styles.content}>{children}</View>}
        </View>
    );
}

const styles = StyleSheet.create({
    section: { alignSelf: "stretch" },
    row: {
        flexDirection: "row", gap: 12, alignItems: "center", minHeight: 56,
        borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#FFFFFF26", paddingVertical: 14,
    },
    title: { fontFamily: FAMILY.sans, fontSize: 15, color: COLORS.text },
    summary: { fontFamily: FAMILY.body, fontSize: 12, color: "#A1A6B1", marginTop: 4, lineHeight: 17 },
    content: { paddingVertical: 10 },
});
