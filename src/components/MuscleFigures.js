import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from "react-native-svg";
import { anterior, posterior, recoveryScale, statusFor } from "../data/muscleAnatomy";

const paintId = color => "muscle" + color.slice(1);

function Materials() {
    return (
        <Defs>
            {recoveryScale.map(({ color, highlight, shadow }) => (
                <LinearGradient key={color} id={paintId(color)} x1="20%" y1="0%" x2="74%" y2="100%">
                    <Stop offset="0" stopColor={highlight} />
                    <Stop offset="0.32" stopColor={color} />
                    <Stop offset="0.65" stopColor={color} />
                    <Stop offset="1" stopColor={shadow} />
                </LinearGradient>
            ))}
            <LinearGradient id="graphite" x1="0%" y1="0%" x2="85%" y2="100%">
                <Stop offset="0" stopColor="#687285" />
                <Stop offset="0.5" stopColor="#353E50" />
                <Stop offset="1" stopColor="#181D29" />
            </LinearGradient>
            <RadialGradient id="haze" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor="#3F526A" stopOpacity={0.38} />
                <Stop offset="1" stopColor="#3F526A" stopOpacity={0} />
            </RadialGradient>
        </Defs>
    );
}

// Neutral areas are deliberately distinct from the eleven trainable groups.
function Silhouette({ rear }) {
    return (
        <G>
            <Path fill="#090F19" d="M0 55 L16 56 19 72 57 87 Q89 82 94 119 L101 185 Q114 194 118 220 L128 264 113 268 78 200 67 174 63 139 43 203 48 231 Q68 294 62 332 L53 389 55 409 Q65 440 58 464 L52 521 35 521 33 487 20 450 25 399 10 334 4 283 0 282Z" />
            {!rear && <>
                <Path fill="url(#graphite)" d="M0 53 L15 52 18 72 52 87 Q32 87 0 97Z" />
                <Path fill="#1C2330" d="M2 72 L15 62 9 83 4 90Z M12 86 L21 76 39 85Z" />
                <Path fill="url(#graphite)" d="M0 242 Q26 239 45 224 L54 255 Q31 252 5 281 H0Z" />
                <Path fill="#101622" d="M0 249 Q24 246 45 232 L47 238 13 259 4 277 0 276Z" />
            </>}
            <Path fill="#364152" d="M80 192 L97 178 103 191 84 205Z" />
            <Path fill="url(#graphite)" d="M113 269 L128 263 140 279 139 299 136 304 134 287 133 309 129 312 128 289 126 313 122 314 121 290 119 309 116 307 114 286 111 295 106 297 108 279Z" />
            <Path fill="#838FA1" opacity={0.52} d="M115 270 L127 265 135 275 124 270 115 274Z M108 281 L115 273 111 285Z" />
            <Path fill="url(#graphite)" d="M26 385 L38 391 52 384 56 401 46 410 31 407 26 399Z" />
            <Path fill="#161D28" d={rear ? "M27 390 L52 390 36 406Z" : "M31 393 L49 390 45 402 36 404Z"} />
            <Path fill="url(#graphite)" d="M35 512 H53 L56 528 72 544 Q76 552 71 555 H32 L29 547 32 532Z" />
            <Path fill="#121722" d="M31 536 L39 541 56 531 70 545 52 542 43 547 31 547Z" />
            <Path fill="#717D90" d="M32 550 Q54 553 73 549 L71 554 H33Z M40 527 L52 521 53 524 39 530Z" />
        </G>
    );
}

function Head({ rear }) {
    return (
        <G>
            <Path fill="url(#graphite)" d="M-20 39 L-17 21 0 13 18 22 20 39 Q26 35 22 49 L18 52 15 60 5 69 H-5 L-15 60 -18 52 Q-26 41 -22 38Z" />
            {!rear && <>
                <Path fill="#252D40" d="M-18 34 Q-4 39 16 27 L14 39 3 45 -3 45 -15 40 -10 51 -1 59 11 53 4 66 -3 66 -14 57Z" />
                <Path fill="#728098" d="M-16 38 L-3 42 -13 41Z M3 42 L15 36 12 40Z M1 42 L3 51 -2 51Z M-6 58 L5 57 0 59Z" />
            </>}
            <Path fill="#1B2331" stroke="#526076" strokeWidth={1.2}
                d="M-19 43 Q-26 38 -21 25 L-26 27 Q-23 17 -10 14 L-16 12 Q-4 5 10 12 L7 7 Q25 10 22 29 L25 25 Q26 37 18 44 L15 29 Q3 39 -10 34 L-4 29 -15 32Z" />
            {rear && <Path fill="#1B2331" d="M-18 26 H18 L17 51 11 62 8 57 3 64 -6 59 -12 62 -18 48Z" />}
            <Path fill="#546179" d="M-20 25 Q-9 9 10 16 Q-3 15 -20 25 M-14 30 Q3 26 13 17 Q9 27 -14 30 M16 17 Q22 21 19 32Z" />
        </G>
    );
}

function Muscle({ name, shape, data, selected, select }) {
    const active = selected === name;
    const { color } = statusFor(data[name]);
    return (
        <G onPress={() => select(name)} accessibilityLabel={name} accessibilityRole="button">
            {active && <Path d={shape.outline} stroke={color} strokeWidth={10} strokeOpacity={0.24}
                strokeLinejoin="round" fill="none" />}
            {/* Keep narrow seams between the mirrored halves tappable. */}
            <Path d={shape.outline} fill={`url(#${paintId(color)})`}
                stroke="transparent" strokeWidth={8} strokeLinejoin="round" />
            <Path d={shape.shade} fill="#061327" opacity={0.39} />
            <Path d={shape.light} fill="#FFFFFF" opacity={0.27} />
            <Path d={shape.outline} stroke={active ? "#FFFFFF" : "#060C16"}
                strokeWidth={active ? 3 : 1.6} strokeLinejoin="round" fill="none" />
        </G>
    );
}

function Figure({ x, rear = false, ...props }) {
    const regions = Object.entries(rear ? posterior : anterior);
    return (
        <G transform={`translate(${x} 0)`}>
            <Ellipse cy={250} rx={160} ry={264} fill="url(#haze)" />
            <Ellipse cy={551} rx={112} ry={15} fill="#111924" stroke="#2B3544" strokeWidth={1.3} />
            <Ellipse cy={551} rx={86} ry={8} fill="#05070C" />
            {[-1, 1].map(side => (
                <G key={side} transform={`scale(${side} 1)`}>
                    <Silhouette rear={rear} />
                    {regions.map(([name, shape]) => (
                        <Muscle key={name} name={name} shape={shape} {...props} />
                    ))}
                </G>
            ))}
            <Head rear={rear} />
        </G>
    );
}

function MuscleFigures(props) {
    return (
        <View style={styles.stage}>
            <Svg width="100%" height="100%" viewBox="0 0 640 576">
                <Materials />
                <Path d="M320 54 V527" stroke="#29303C" strokeDasharray="3 13" strokeWidth={2} />
                <Figure x={160} {...props} />
                <Figure x={480} rear {...props} />
            </Svg>
        </View>
    );
}

export default React.memo(MuscleFigures);

const styles = StyleSheet.create({
    stage: { width: "100%", maxWidth: 480, aspectRatio: 640 / 576, alignSelf: "center" },
});
