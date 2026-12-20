import React from "react";
import { Text, StyleSheet } from "react-native";

// Only for short values and labels whose unit must stay on the same line.
export default function MetricText({ style, ...props }) {
    return <Text {...props} numberOfLines={1} adjustsFontSizeToFit style={[styles.metric, style]} />;
}

const styles = StyleSheet.create({
    metric: {
        alignSelf: "stretch", minWidth: 0, textAlign: "center",
        includeFontPadding: false, textAlignVertical: "center", fontVariant: ["tabular-nums"],
    },
});
