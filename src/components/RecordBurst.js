import React, { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export const gold = "#FFD178";

export default function RecordBurst({ delay = 0 }) {
    const progress = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        let disposed = false;
        AccessibilityInfo.isReduceMotionEnabled().then(reduced => {
            if (disposed || reduced) return;
            Animated.timing(progress, { toValue: 1, duration: 1000, delay, useNativeDriver: true }).start();
        }).catch(() => {});
        return () => {
            disposed = true;
            progress.stopAnimation();
        };
    }, [delay, progress]);
    const scale = progress.interpolate({ inputRange: [0, 0.32, 0.6, 1], outputRange: [1, 1.36, 0.94, 1] });
    const opacity = progress.interpolate({ inputRange: [0, 0.2, 0.55, 1], outputRange: [0, 1, 1, 0] });
    const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-10, -25] });
    return (
        <View pointerEvents="none" style={styles.frame}>
            {Array.from({ length: 10 }, (_, i) => (
                <Animated.View key={i} style={[styles.ray, { opacity, height: i % 2 ? 4 : 7,
                    transform: [{ rotate: `${i * 36}deg` }, { translateY }] }]} />
            ))}
            <Animated.View style={{ transform: [{ scale }] }}>
                <Ionicons name="trophy" size={19} color={gold} />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    frame: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
    ray: { position: "absolute", width: 2, borderRadius: 1, backgroundColor: gold },
});
