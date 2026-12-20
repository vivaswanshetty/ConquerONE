import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, Animated, Easing,
    StatusBar, Dimensions, Platform
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS, FAMILY } from "../utils/theme";

const { width, height } = Dimensions.get("window");

export default function UpdateScreen() {
    const [spin] = useState(new Animated.Value(0));
    const [fade] = useState(new Animated.Value(0));

    useEffect(() => {
        // Entrance animation
        Animated.timing(fade, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
        }).start();

        // Infinite rotation for the ring
        const spinner = Animated.loop(
            Animated.timing(spin, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );
        spinner.start();
        return () => spinner.stop();
    }, []);

    const rotate = spin.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            <Animated.View style={[styles.content, { opacity: fade }]}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>UPDATING{"\n"}CONQUER ONE</Text>
                </View>

                {/* Progress Ring */}
                <View style={styles.ringContainer}>
                    <View style={styles.ringBase} />
                    <Animated.View style={[styles.ringRunner, { transform: [{ rotate }] }]}>
                        <LinearGradient
                            colors={[COLORS.primary, "transparent"]}
                            style={styles.gradient}
                            start={{ x: 1, y: 0 }}
                            end={{ x: 0, y: 1 }}
                        />
                    </Animated.View>
                    <View style={styles.centerHole} />
                </View>

            </Animated.View>

            {/* Ambient Background Glow */}
            <View style={styles.glow} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        width: "100%",
        alignItems: "center",
        zIndex: 10,
    },
    header: {
        alignItems: "center",
        marginBottom: 80,
    },
    title: {
        fontSize: 32,
        fontFamily: FAMILY.accent2,
        color: COLORS.text,
        textAlign: "center",
        letterSpacing: 2,
        lineHeight: 42,
    },
    ringContainer: {
        width: 220,
        height: 220,
        alignItems: "center",
        justifyContent: "center",
    },
    ringBase: {
        width: 200,
        height: 200,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
        position: "absolute",
    },
    ringRunner: {
        width: 205,
        height: 205,
        borderRadius: 102.5,
        overflow: "hidden",
    },
    gradient: {
        width: "100%",
        height: "50%",
    },
    centerHole: {
        width: 198,
        height: 198,
        borderRadius: 99,
        backgroundColor: "#000",
        position: "absolute",
    },
    glow: {
        position: "absolute",
        width: width * 1.5,
        height: width * 1.5,
        borderRadius: width,
        backgroundColor: COLORS.primary,
        opacity: 0.03,
        zIndex: 1,
    }
});
