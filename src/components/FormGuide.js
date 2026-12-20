import React, { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FAMILY } from "../utils/theme";

// Keep Metro asset handles out of serialized plans, history and resumed sessions.
const guides = {
    "Bench Supported Single Arm Cable Lat Pulldown": require("../../assets/form/lat.jpg"),
    "Cable Reverse Wrist Curl": require("../../assets/form/wrist.jpg"),
    "Seated High-to-Low Cable Fly": require("../../assets/form/fly.jpg"),
    "Cable Spider Curl": require("../../assets/form/spider.jpg"),
};

export default function FormGuide({ exercise, active = false }) {
    const [open, setOpen] = useState(false);
    const source = guides[exercise.name];
    if (!source) return null;
    return (
        <View style={[s.card, active ? s.active : s.detail]}>
            <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: open }}
                style={s.header} activeOpacity={0.75} onPress={() => setOpen(value => !value)}>
                <Ionicons name="images-outline" size={18} color="#FF777A" />
                <Text style={s.label}>{open ? "Hide form" : "View form"}</Text>
                <Text style={s.muscle} numberOfLines={1}>{exercise.primaryTarget}</Text>
                <Ionicons name={open ? "chevron-up" : "chevron-down"} size={16} color="#CDD0D9" />
            </TouchableOpacity>
            {open && (
                <>
                    <Image style={s.image} source={source} resizeMode="contain" accessible
                        accessibilityLabel={exercise.name + ". " + exercise.tips?.join(" ")} />
                    <View style={s.captions}>
                        <Text style={s.caption}>01  START</Text>
                        <Text style={s.caption}>02  FINISH</Text>
                    </View>
                </>
            )}
        </View>
    );
}

const s = StyleSheet.create({
    card: { overflow: "hidden", borderRadius: 16, backgroundColor: "#101014", borderWidth: 1, borderColor: "#FFFFFF1F" },
    active: { marginTop: 18, alignSelf: "stretch", marginHorizontal: 20 },
    detail: { marginBottom: 16 },
    header: { paddingHorizontal: 14, minHeight: 48, flexDirection: "row", gap: 9, alignItems: "center" },
    label: { color: "#F7F7FA", fontFamily: FAMILY.bold, fontSize: 14 },
    muscle: { flex: 1, textAlign: "right", fontFamily: FAMILY.body, fontSize: 12, color: "#A8ACBA" },
    image: { width: "100%", height: undefined, aspectRatio: 2 },
    captions: { flexDirection: "row", paddingVertical: 12 },
    caption: { flex: 1, textAlign: "center", fontFamily: FAMILY.monoBold, fontSize: 10, letterSpacing: 1, color: "#C5C8D0" },
});
