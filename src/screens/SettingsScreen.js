import Disclosure from "../components/Disclosure";
import { dayKey, freezeSummary } from "../utils/streak";
import React, { useState, useEffect, useRef } from "react";
import {
    View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, Platform, Animated, Modal, Share,
    ActivityIndicator,
} from "react-native";
import * as Speech from "expo-speech";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import * as Haptics from "expo-haptics";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Updates from "expo-updates";
import { COLORS, FONTS, SPACING, RADIUS, FAMILY, APP_VERSION } from "../utils/theme";
import { getSettings, saveSettings, DEFAULT_SETTINGS } from "../utils/settings";
import {
    clearHistory, clearAllData,
    getWorkoutHistory, getStreak,
    getStreakFreezeLog,
} from "../utils/storage";
import {
    getReminderSettings, scheduleReminder, disableReminder,
    requestNotifPermission, sendStreakAtRiskNotif
} from "../utils/notifications";
import UpdateScreen from "./UpdateScreen";
import StreakFreezeModal from "../components/StreakFreezeModal";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { setAudioSettings, previewWorkoutVoice } from "../utils/audio";


/* --- Legal Content --- */
const TERMS_CONTENT = `CONQUER ONE - TERMS OF USE

1. ACCEPTANCE
By using Conquer One, you agree to these terms. If you do not agree, do not use the application.

2. LICENSE
We grant you a personal, non-exclusive license to use the app for personal fitness tracking for the duration of its life cycle.

3. DATA PRIVACY
We respect your privacy. All workout data is stored locally on your device and synced with your private Firebase account as described in our Privacy Policy.

4. UPDATES
We may update the app at any time to improve performance or security.
`;

const DISCLAIMER_CONTENT = `HEALTH & SAFETY DISCLAIMER

1. NO MEDICAL ADVICE
The content in Conquer One is for informational purposes only. It is not medical advice and is not intended to replace professional consultation.

2. PHYSICAL RISK
Fitness training involves inherent risks of injury. Consult a physician before starting any new exercise program, especially if you have pre-existing conditions.

3. ASSUMPTION OF RISK
By using this app, you acknowledge and assume all risks associated with your physical activity. Conquer One is not responsible for any injuries sustained while training.

4. EQUIPMENT SAFETY
Ensure all equipment is properly maintained and used according to manufacturer instructions.
`;

const REST_OPTIONS = [
    { label: "NONE", val: 0 },
    { label: "+15S", val: 15 },
    { label: "+30S", val: 30 },
    { label: "+45S", val: 45 },
];

const WEIGHT_UNITS = [
    { label: "KG", val: "kg" },
    { label: "LBS", val: "lbs" },
];

const TIME_SLOTS = [
    { label: "07:00 AM", hour: 7, minute: 0 },
    { label: "12:00 PM", hour: 12, minute: 0 },
    { label: "06:00 PM", hour: 18, minute: 0 },
    { label: "09:00 PM", hour: 21, minute: 0 },
];

export default function SettingsScreen({ navigation, route }) {
    const insets = useSafeAreaInsets();
    const scrollRef = useRef(null);
    const notificationsY = useRef(0);
    const { user, profile = null } = useAuth();
    const { showDialog } = useNotification();
    const displayName = profile?.fullName || user?.displayName || "Athlete";
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [saved, setSaved] = useState(false);
    const [reminder, setReminder] = useState({ enabled: false, hour: 18, minute: 0 });
    const [freezeLog, setFreezeLog] = useState([]);
    const isFrozenToday = freezeLog.some(f => f.date === dayKey());
    const [freezeReasonModalVisible, setFreezeReasonModalVisible] = useState(false);
    const [streakVal, setStreakVal] = useState(0);
    const [updateStatus, setUpdateStatus] = useState("idle");
    const [updateId, setUpdateId] = useState(null);
    const [loaded, setLoaded] = useState(false);
    const [showPicker, setShowPicker] = useState(false);
    const [isDownloadingUpdate, setIsDownloadingUpdate] = useState(false);
    const [legalModal, setLegalModal] = useState({ visible: false, title: "", content: "" });
    const [showVoiceModal, setShowVoiceModal] = useState(false);
    const contentFade = useRef(new Animated.Value(0)).current;
    const headerFade = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        loadInitial();
    }, []);

    const loadInitial = async () => {
        // Fetch all at once
        const [s, r, curStreak, freezeLog] = await Promise.all([
            getSettings(),
            getReminderSettings(),
            getStreak(),
            getStreakFreezeLog()
        ]);

        setSettings(s);
        setReminder(r);
        setUpdateId(Updates.updateId);
        setStreakVal(curStreak || 0);
        setFreezeLog(freezeLog);
        setLoaded(true);
        Animated.timing(contentFade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    };

    useEffect(() => {
        if (route?.params?.scrollTo === "notifications" && loaded) {
            setTimeout(() => {
                scrollRef.current?.scrollTo({ y: notificationsY.current, animated: true });
            }, 600);
        }
    }, [route?.params?.scrollTo, loaded]);

    const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1500); };

    const update = async (key, val) => {
        const next = { ...settings, [key]: val };
        setSettings(next);
        await saveSettings(next);
        flash();
    };

    const toggleReminder = async (val) => {
        if (val) {
            const granted = await requestNotifPermission();
            if (!granted) {
                showDialog({
                    title: "PERMISSION REQUIRED",
                    message: "Enable notifications in settings to activate reminders.",
                    confirmText: "CLOSE",
                    singleButton: true
                });
                return;
            }
            await scheduleReminder(reminder.hour, reminder.minute);
        } else {
            await disableReminder();
        }
        setReminder(r => ({ ...r, enabled: val }));
        flash();
    };

    if (isDownloadingUpdate) return <UpdateScreen />;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#000" translucent />

            <Animated.View style={[styles.header, {
                paddingTop: insets.top + 12,
                opacity: headerFade
            }]}>
                <View style={{ width: 60, alignItems: "flex-start" }}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.7}
                        hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                    >
                        <Ionicons name="chevron-back" size={22} color={COLORS.text} />
                    </TouchableOpacity>
                </View>
                <Text adjustsFontSizeToFit numberOfLines={1} style={styles.headerTitle}>SETTINGS</Text>
                <View style={{ width: 60, alignItems: "flex-end" }}>
                    {saved && (
                        <View style={[styles.savedBadge, { backgroundColor: "rgba(237,234,227,0.06)" }]}>
                            <Text style={[styles.savedText, { color: COLORS.text }]} adjustsFontSizeToFit numberOfLines={1}>SAVED</Text>
                        </View>
                    )}
                </View>
            </Animated.View>

            <Animated.ScrollView
                ref={scrollRef}
                showsVerticalScrollIndicator={false}
                overScrollMode="never"
                contentContainerStyle={{ paddingBottom: 0 }}
                style={{ opacity: contentFade, transform: [{ translateY: contentFade.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}
            >



                <Disclosure title="Workout display and rest" icon="barbell-outline" inset={20}>
                    <View style={styles.card}>
                        <ToggleRow
                            label="Persistent Display"
                            sublabel="Prevent screen lockout during workouts"
                            icon="phone-portrait-outline"
                            value={settings.keepScreenOn}
                            onToggle={(v) => update("keepScreenOn", v)}
                        />
                        <Divider />
                        <ToggleRow
                            label="Auto-Rest"
                            sublabel="Rest timer starts on set completion"
                            icon="timer-outline"
                            value={settings.autoStartRest}
                            onToggle={(v) => update("autoStartRest", v)}
                        />
                        <Divider />
                        <ToggleRow
                            label="Calorie Analytics"
                            sublabel="Real-time estimate of energy burned"
                            icon="flame-outline"
                            value={settings.showCalories}
                            onToggle={(v) => update("showCalories", v)}
                        />
                        <Divider />
                        <ToggleRow
                            label="Mindset Cues"
                            sublabel="Motivational quotes during rest"
                            icon="bulb-outline"
                            value={settings.restMindset}
                            onToggle={(v) => update("restMindset", v)}
                        />
                    </View>
                </Disclosure>
                <Disclosure title="Set logging and units" icon="clipboard-outline" inset={20}>
                    <View style={styles.card}>
                        <ToggleRow
                            label="Set Logging"
                            sublabel="Prompt for performance after every set"
                            icon="create-outline"
                            value={settings.setLoggingEnabled}
                            onToggle={(v) => update("setLoggingEnabled", v)}
                        />
                        <Divider />
                        <View style={styles.chipSection}>
                            <View style={styles.chipLabelRow}>
                                <Ionicons name="scale-outline" size={16} color={COLORS.textMuted} />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.chipLabel}>MASS UNIT</Text>
                                    <Text style={styles.chipSub}>Metric system for logging & tracking</Text>
                                </View>
                            </View>
                            <View style={styles.chipRow}>
                                {WEIGHT_UNITS.map((u) => (
                                    <TouchableOpacity
                                        key={u.val}
                                        style={[styles.chip, settings.weightUnit === u.val && styles.chipActive]}
                                        onPress={() => update("weightUnit", u.val)}
                                        activeOpacity={0.75}
                                    >
                                        <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.chipText, settings.weightUnit === u.val && styles.chipTextActive]}>
                                            {u.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                </Disclosure>
                <Disclosure title="Sound, voice and vibration" icon="volume-medium-outline" inset={20}>
                    <View style={styles.card}>
                        <ToggleRow
                            label="Haptic Feedback"
                            sublabel="Vibration cues during sessions"
                            icon="finger-print-outline"
                            value={settings.vibrationEnabled}
                            onToggle={(v) => update("vibrationEnabled", v)}
                        />
                        <Divider />
                        <ToggleRow
                            label="Voice Guidance"
                            sublabel="Exercise and rest audio cues"
                            icon="mic-outline"
                            value={settings.soundEnabled}
                            onToggle={(v) => {
                                update("soundEnabled", v);
                                setAudioSettings({ ...settings, soundEnabled: v });
                            }}
                        />
                        {settings.soundEnabled && (
                            <>
                                <Divider />
                                <TouchableOpacity
                                    style={styles.voicePickerRow}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setShowVoiceModal(true);
                                    }}
                                    activeOpacity={0.75}
                                >
                                    <View style={styles.voicePickerIconBox}>
                                        <Ionicons name="volume-high" size={17} color={COLORS.primary} />
                                    </View>
                                    <View style={styles.voicePickerInfo}>
                                        <Text style={styles.voicePickerLabel}>WORKOUT VOICE & PACE</Text>
                                        <Text style={styles.voicePickerSub} numberOfLines={1}>
                                            {settings.workoutVoiceName || "Device Default Voice"} · {settings.workoutVoiceRate ? `${settings.workoutVoiceRate}x` : "0.95x"}
                                        </Text>
                                    </View>
                                    <View style={styles.voicePickerAction}>
                                        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.voicePickerActionText}>CONFIGURE</Text>
                                        <Ionicons name="chevron-forward" size={14} color={COLORS.textSub} />
                                    </View>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </Disclosure>
                <Disclosure title="Extra rest time" icon="time-outline" inset={20}>
                    <View style={styles.card}>
                        <View style={styles.chipSection}>
                            <View style={styles.chipLabelRow}>
                                <Ionicons name="add-circle-outline" size={16} color={COLORS.textMuted} />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.chipLabel}>RECOVERY OFFSET</Text>
                                    <Text style={styles.chipSub}>Global extension for recovery phases</Text>
                                </View>
                            </View>
                            <View style={styles.chipRow}>
                                {REST_OPTIONS.map((opt) => (
                                    <TouchableOpacity
                                        key={opt.val}
                                        style={[styles.chip, settings.extraRestSec === opt.val && styles.chipActive]}
                                        onPress={() => update("extraRestSec", opt.val)}
                                        activeOpacity={0.75}
                                    >
                                        <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.chipText, settings.extraRestSec === opt.val && styles.chipTextActive]}>
                                            {opt.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                </Disclosure>
                <SectionLabel title="STREAK PROTECTION" icon="flame-outline" />
                <View style={[styles.card, { paddingVertical: 10 }]}>
                    <ToggleRow
                        label="Enable Streak Insurance"
                        sublabel="Protect one day or schedule a longer break"
                        icon="shield-checkmark-outline"
                        value={settings.streakFreezeEnabled}
                        onToggle={(v) => update("streakFreezeEnabled", v)}
                    />

                    {settings.streakFreezeEnabled && (
                        <View style={styles.freezeActionArea}>
                            <View style={styles.freezeDivider} />
                            <TouchableOpacity
                                style={[styles.freezeMainBtn, isFrozenToday && styles.freezeMainBtnActive]}
                                onPress={() => setFreezeReasonModalVisible(true)}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.freezeIconCircle, isFrozenToday && { backgroundColor: 'rgba(96,165,250,0.1)' }]}>
                                    <Ionicons
                                        name={isFrozenToday ? "snow" : "snow-outline"}
                                        size={20}
                                        color={isFrozenToday ? "#60A5FA" : COLORS.textSub}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={[styles.freezeActionTitle, isFrozenToday && { color: "#60A5FA" }]}>
                                        {isFrozenToday ? "MANAGE STREAK FREEZE" : "PLAN A STREAK FREEZE"}
                                    </Text>
                                    <Text style={styles.freezeActionSub}>
                                        {freezeSummary(freezeLog)}
                                    </Text>
                                </View>
                                {isFrozenToday && (
                                    <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
                                )}
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <View onLayout={e => { notificationsY.current = e.nativeEvent.layout.y; }}>
                    <SectionLabel title="REMINDERS" icon="notifications-outline" />
                </View>
                <View style={styles.card}>
                    <ToggleRow
                        label="Daily Reminder"
                        sublabel="Notification to stay on track"
                        icon="alarm-outline"
                        value={reminder.enabled}
                        onToggle={toggleReminder}
                    />
                    {reminder.enabled && (
                        <>
                            <Divider />
                            <View style={{ paddingHorizontal: 24, paddingBottom: 20, paddingTop: 12 }}>
                                <Text style={styles.chipSub}>DEPLOYMENT SCHEDULE</Text>
                                <View style={[styles.chipRow, { paddingTop: 16 }]}>
                                    {TIME_SLOTS.map((slot) => {
                                        const active = reminder.hour === slot.hour && reminder.minute === slot.minute;
                                        return (
                                            <TouchableOpacity
                                                key={slot.label}
                                                style={[styles.chip, active && styles.chipActive]}
                                                activeOpacity={0.75}
                                                onPress={async () => {
                                                    await scheduleReminder(slot.hour, slot.minute);
                                                    setReminder(r => ({ ...r, hour: slot.hour, minute: slot.minute }));
                                                    flash();
                                                }}
                                            >
                                                <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.chipText, active && styles.chipTextActive]}>
                                                    {slot.label}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                    <TouchableOpacity
                                        style={[styles.chip, styles.chipCustom]}
                                        activeOpacity={0.75}
                                        onPress={() => setShowPicker(true)}
                                    >
                                        <Ionicons name="time-outline" size={14} color={COLORS.textSub} style={{ marginRight: 6 }} />
                                        <Text adjustsFontSizeToFit numberOfLines={1} style={styles.chipText}>
                                            {(() => {
                                                const h = reminder.hour % 12 || 12;
                                                const m = String(reminder.minute).padStart(2, "0");
                                                const p = reminder.hour >= 12 ? "PM" : "AM";
                                                const isPreset = TIME_SLOTS.some(s => s.hour === reminder.hour && s.minute === reminder.minute);
                                                return isPreset ? "CUSTOM" : `${h}:${m} ${p}`;
                                            })()}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                                {showPicker && (
                                    <DateTimePicker
                                        value={(() => {
                                            const d = new Date();
                                            d.setHours(reminder.hour);
                                            d.setMinutes(reminder.minute);
                                            return d;
                                        })()}
                                        mode="time"
                                        is24Hour={false}
                                        display={Platform.OS === "ios" ? "spinner" : "default"}
                                        onChange={async (event, selectedDate) => {
                                            setShowPicker(false);
                                            if (selectedDate) {
                                                const h = selectedDate.getHours();
                                                const m = selectedDate.getMinutes();
                                                await scheduleReminder(h, m);
                                                setReminder(r => ({ ...r, hour: h, minute: m }));
                                                flash();
                                            }
                                        }}
                                    />
                                )}
                            </View>
                        </>
                    )}
                </View>

                <Disclosure title="About and updates" icon="cloud-download-outline" inset={20}>
                    <View style={styles.card}>
                        <InfoRow
                            label="App Version"
                            value={APP_VERSION || "1.0.0"}
                            icon="layers-outline"
                        />
                        <Divider />
                        <InfoRow
                            label="Channel"
                            value={__DEV__ ? "development" : (Updates.channel || "production")}
                            icon="git-branch-outline"
                        />
                        <Divider />
                        <InfoRow
                            label="Running Update ID"
                            value={__DEV__ ? "DEV" : (updateId ? updateId.slice(0, 8).toUpperCase() : "EMBEDDED")}
                            icon="finger-print-outline"
                        />
                        <Divider />
                        <TouchableOpacity
                            style={styles.toggleRow}
                            activeOpacity={0.7}
                            onPress={() => Share.share({ message: "💪 CONQUER ONE — Elite Training Program. Train like a champion!\n\nDownload: https://conquer-one.app", title: "CONQUER ONE" })}
                        >
                            <View style={styles.toggleIconWrap}>
                                <Ionicons name="share-social-outline" size={18} color={COLORS.textSub} />
                            </View>
                            <View style={styles.toggleInfo}>
                                <Text style={styles.toggleLabel}>SHARE APP</Text>
                                <Text style={styles.toggleSub}>Invite friends to train with ConquerONE</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.1)" />
                        </TouchableOpacity>
                        <Divider />
                        <TouchableOpacity
                            style={styles.toggleRow}
                            activeOpacity={0.7}
                            onPress={() => Linking.openURL("mailto:support@conquer-one.app?subject=CONQUER ONE - SUPPORT REQUEST")}
                        >
                            <View style={styles.toggleIconWrap}>
                                <Ionicons name="help-buoy-outline" size={18} color={COLORS.textSub} />
                            </View>
                            <View style={styles.toggleInfo}>
                                <Text style={styles.toggleLabel}>CONTACT SUPPORT</Text>
                                <Text style={styles.toggleSub}>Direct channel to the engineering team</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.1)" />
                        </TouchableOpacity>
                        <Divider />
                        <TouchableOpacity
                            style={styles.toggleRow}
                            activeOpacity={0.7}
                            onPress={() => Linking.openURL("mailto:support@conquer-one.app?subject=BUG REPORT - v2.0.0")}
                        >
                            <View style={styles.toggleIconWrap}>
                                <Ionicons name="bug-outline" size={18} color={COLORS.textSub} />
                            </View>
                            <View style={styles.toggleInfo}>
                                <Text style={styles.toggleLabel}>BUG REPORT</Text>
                                <Text style={styles.toggleSub}>Report technical anomalies in the system</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.1)" />
                        </TouchableOpacity>
                        <Divider />
                        <TouchableOpacity
                            style={styles.updateCheckRow}
                            activeOpacity={0.7}
                            onPress={async () => {
                                setUpdateStatus("checking");
                                try {
                                    const result = await Updates.checkForUpdateAsync();
                                    if (result.isAvailable) {
                                        setUpdateStatus("available");
                                        setIsDownloadingUpdate(true);
                                        try {
                                            await Updates.fetchUpdateAsync();
                                            setTimeout(() => {
                                                Updates.reloadAsync();
                                            }, 2000);
                                        } catch (fetchErr) {
                                            console.warn("Fetch failed", fetchErr);
                                            setIsDownloadingUpdate(false);
                                            setUpdateStatus("error");
                                        }
                                    } else {
                                        setUpdateStatus("latest");
                                        setTimeout(() => setUpdateStatus("idle"), 3000);
                                    }
                                } catch (e) {
                                    setUpdateStatus("error");
                                    setIsDownloadingUpdate(false);
                                    setTimeout(() => setUpdateStatus("idle"), 3000);
                                }
                            }}
                        >
                            <Ionicons
                                name={
                                    updateStatus === "checking" ? "sync-outline" :
                                        updateStatus === "available" ? "download-outline" :
                                            updateStatus === "latest" ? "checkmark-circle-outline" :
                                                updateStatus === "error" ? "alert-circle-outline" :
                                                    "refresh-outline"
                                }
                                size={18}
                                color={
                                    updateStatus === "latest" ? "#A0A0A0" :
                                        updateStatus === "error" ? COLORS.accent :
                                            COLORS.textSub
                                }
                            />
                            <Text style={[
                                styles.updateCheckText,
                                updateStatus === "latest" && { color: "#A0A0A0" },
                                updateStatus === "error" && { color: COLORS.accent },
                            ]}>
                                {updateStatus === "checking" ? "CHECKING..." :
                                    updateStatus === "available" ? "DOWNLOADING..." :
                                        updateStatus === "latest" ? "UP TO DATE" :
                                            updateStatus === "error" ? "CHECK FAILED" :
                                                "CHECK FOR UPDATES"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Disclosure>
                <Disclosure title="Legal and safety" icon="shield-checkmark-outline" inset={20}>
                    <View style={styles.card}>
                        <TouchableOpacity
                            style={styles.toggleRow}
                            activeOpacity={0.7}
                            onPress={() => setLegalModal({ visible: true, title: "TERMS OF USE", content: TERMS_CONTENT })}
                        >
                            <View style={styles.toggleIconWrap}>
                                <Ionicons name="document-text-outline" size={18} color={COLORS.textSub} />
                            </View>
                            <View style={styles.toggleInfo}>
                                <Text style={styles.toggleLabel}>TERMS OF USE</Text>
                                <Text style={styles.toggleSub}>Review our usage agreement</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.1)" />
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <TouchableOpacity
                            style={styles.toggleRow}
                            activeOpacity={0.7}
                            onPress={() => setLegalModal({ visible: true, title: "HEALTH DISCLAIMER", content: DISCLAIMER_CONTENT })}
                        >
                            <View style={styles.toggleIconWrap}>
                                <Ionicons name="medical-outline" size={18} color={COLORS.textSub} />
                            </View>
                            <View style={styles.toggleInfo}>
                                <Text style={styles.toggleLabel}>DISCLAIMER</Text>
                                <Text style={styles.toggleSub}>Physical safety & risk notice</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.1)" />
                        </TouchableOpacity>
                    </View>
                </Disclosure>
                <Disclosure title="Reset or delete data" icon="trash-outline" inset={20}>
                    <View style={styles.dangerCard}>
                        <TouchableOpacity
                            style={styles.dangerRow}
                            activeOpacity={0.7}
                            onPress={() =>
                                showDialog({
                                    title: "ERASE HISTORY?",
                                    message: "Permanently delete session archives, streaks, and performance metrics. Control settings persist.",
                                    confirmText: "CONFIRM ERASURE",
                                    cancelText: "ABORT",
                                    isDestructive: true,
                                    onConfirm: async () => {
                                        await clearHistory();
                                        flash();
                                    }
                                })
                            }
                        >
                            <Ionicons name="trash-outline" size={18} color={COLORS.accent} style={{ marginRight: 16 }} />
                            <View style={styles.dangerInfo}>
                                <Text style={styles.dangerLabel}>DELETE HISTORY</Text>
                                <Text style={styles.dangerSub}>Wipe all workout logs and streaks</Text>
                            </View>
                        </TouchableOpacity>

                        <View style={styles.dangerDivider} />

                        <TouchableOpacity
                            style={styles.dangerRow}
                            activeOpacity={0.7}
                            onPress={() =>
                                showDialog({
                                    title: "RESET EVERYTHING?",
                                    message: "All history and settings will be wiped. The app will return to its original state.",
                                    confirmText: "RESET",
                                    cancelText: "ABORT",
                                    isDestructive: true,
                                    onConfirm: async () => {
                                        await clearAllData();
                                        navigation.replace("Onboarding");
                                    }
                                })
                            }
                        >
                            <Ionicons name="nuclear-outline" size={18} color={COLORS.accent} style={{ marginRight: 16 }} />
                            <View style={styles.dangerInfo}>
                                <Text style={styles.dangerLabel}>FACTORY RESET</Text>
                                <Text style={styles.dangerSub}>Wipe all data and restart</Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.resetBtn}
                        onPress={() => {
                            showDialog({
                                title: "RESTORE DEFAULTS?",
                                message: "This will reset all settings to their original values. Your workout data will NOT be affected.",
                                confirmText: "RESET",
                                cancelText: "CANCEL",
                                isDestructive: true,
                                onConfirm: async () => {
                                    await saveSettings(DEFAULT_SETTINGS);
                                    setSettings(DEFAULT_SETTINGS);
                                    flash();
                                }
                            });
                        }}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="refresh-outline" size={14} color={COLORS.textMuted} />
                        <Text style={styles.resetText}>RESTORE DEFAULT SETTINGS</Text>
                    </TouchableOpacity>
                </Disclosure>
                <View style={[styles.creditWrap, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <Text style={styles.creditText}>BUILT FOR POWER BY <Text style={styles.creditName}>VIVASWAN SHETTY</Text></Text>
                    <Text style={styles.creditVersion}>CONQUER ONE v{APP_VERSION}</Text>
                </View>
            </Animated.ScrollView>

            <LegalModal
                visible={legalModal.visible}
                title={legalModal.title}
                content={legalModal.content}
                onClose={() => setLegalModal({ ...legalModal, visible: false })}
            />

            <WorkoutVoiceModal
                visible={showVoiceModal}
                currentVoice={settings.workoutVoice || "default"}
                currentVoiceName={settings.workoutVoiceName || "Device Default"}
                currentPitch={settings.workoutVoicePitch ?? 1.0}
                currentRate={settings.workoutVoiceRate ?? 0.95}
                onClose={() => setShowVoiceModal(false)}
                onSave={async (voiceId, voiceName, pitch, rate) => {
                    const next = {
                        ...settings,
                        workoutVoice: voiceId,
                        workoutVoiceName: voiceName,
                        workoutVoicePitch: pitch,
                        workoutVoiceRate: rate,
                    };
                    setSettings(next);
                    await saveSettings(next);
                    setAudioSettings(next);
                    setShowVoiceModal(false);
                    flash();
                }}
            />

            <StreakFreezeModal
                visible={freezeReasonModalVisible}
                onClose={() => setFreezeReasonModalVisible(false)}
                freezeLog={freezeLog}
                onSaved={async () => {
                    setFreezeReasonModalVisible(false);
                    setFreezeLog(await getStreakFreezeLog());
                    flash();
                }}
                currentStreak={streakVal}
            />
        </View>
    );
}

function LegalModal({ visible, title, content, onClose }) {
    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.modalOverlay}>
                <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
                <View style={styles.modalSheet}>
                    {/* macOS Liquid Glass Gradient */}
                    <LinearGradient
                        colors={['rgba(32, 32, 40, 0.95)', 'rgba(14, 14, 18, 0.98)', 'rgba(8, 8, 10, 0.99)']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0.2, y: 1 }}
                        style={StyleSheet.absoluteFill}
                    />
                    {/* Top Gloss Specular Highlight */}
                    <LinearGradient
                        colors={['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.02)', 'transparent']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 80 }}
                        pointerEvents="none"
                    />

                    <View style={styles.modalHandle} />
                    <Text style={styles.modalTitle}>{title}</Text>
                    <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 400 }}>
                        <Text style={styles.legalBody}>{content}</Text>
                    </ScrollView>
                    <TouchableOpacity style={styles.modalCloseBtn} onPress={onClose} activeOpacity={0.8}>
                        <Text style={styles.modalCloseText}>UNDERSTOOD</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

function Divider() { return <View style={styles.divider} />; }

function SectionLabel({ title, icon }) {
    return (
        <View style={styles.sectionLabelRow}>
            {icon && <Ionicons name={icon} size={12} color={COLORS.textMuted} />}
            <Text style={styles.sectionLabel}>{title}</Text>
        </View>
    );
}

function ToggleRow({ label, sublabel, icon, value, onToggle, disabled }) {
    return (
        <TouchableOpacity
            style={[styles.toggleRow, disabled && { opacity: 0.3 }]}
            activeOpacity={0.7}
            onPress={() => onToggle(!value)}
            disabled={disabled}
        >
            {icon && (
                <View style={styles.toggleIconWrap}>
                    <Ionicons name={icon} size={18} color={COLORS.textSub} />
                </View>
            )}
            <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>{label.toUpperCase()}</Text>
                {sublabel && <Text style={styles.toggleSub}>{sublabel}</Text>}
            </View>
            <PremiumSwitch value={value} disabled={disabled} />
        </TouchableOpacity>
    );
}

function PremiumSwitch({ value, disabled }) {
    const swAnim = useRef(new Animated.Value(value ? 1 : 0)).current;

    useEffect(() => {
        Animated.spring(swAnim, {
            toValue: value ? 1 : 0,
            friction: 8,
            tension: 40,
            useNativeDriver: false,
        }).start();
    }, [value]);

    const trackColor = swAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["rgba(255,255,255,0.06)", COLORS.primary],
    });

    const thumbTranslate = swAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [2, 18],
    });

    return (
        <Animated.View style={[styles.appleSwitchTrack, { backgroundColor: trackColor }]}>
            <Animated.View style={[
                styles.appleSwitchThumb,
                { transform: [{ translateX: thumbTranslate }] }
            ]} />
        </Animated.View>
    );
}

function InfoRow({ label, value, icon }) {
    return (
        <View style={styles.infoRow}>
            {icon && <Ionicons name={icon} size={18} color={COLORS.textMuted} style={{ marginRight: 16 }} />}
            <Text style={styles.infoLabel}>{label.toUpperCase()}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    header: {
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        paddingHorizontal: 20, paddingBottom: 16, paddingTop: 8,
    },
    backBtn: {
        width: 36, height: 36, borderRadius: RADIUS.pill, backgroundColor: COLORS.bgCard,
        alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border,
    },
    headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontFamily: FAMILY.bold, color: COLORS.text, letterSpacing: 0.5 },
    savedBadge: { backgroundColor: "rgba(255, 255, 255, 0.06)", paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border },
    savedText: { fontSize: 9, fontFamily: FAMILY.monoBold, color: COLORS.text },

    betaBadge: { backgroundColor: "rgba(255, 255, 255, 0.05)", paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border },
    betaText: { fontSize: 9, fontFamily: FAMILY.mono, color: COLORS.textMuted },

    sectionLabelRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, marginTop: 28, marginBottom: 12 },
    sectionLabel: { fontSize: 11, fontFamily: FAMILY.bold, color: COLORS.textMuted, letterSpacing: 1.2 },

    card: {
        marginHorizontal: 20, backgroundColor: COLORS.bgCard,
        borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden",
    },
    divider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 20 },

    toggleRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 16, gap: 14 },
    toggleIconWrap: { width: 36, height: 36, borderRadius: RADIUS.pill, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
    toggleInfo: { flex: 1 },
    toggleLabel: { fontSize: 13, fontFamily: FAMILY.medium, color: COLORS.text },
    toggleSub: { fontSize: 11, fontFamily: FAMILY.regular, color: COLORS.textSub, marginTop: 2 },

    appleSwitchTrack: {
        width: 38,
        height: 22,
        borderRadius: 11,
        padding: 2,
        justifyContent: "center",
    },
    appleSwitchThumb: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: "#FFFFFF",
    },

    chipSection: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 16 },
    chipLabelRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 12 },
    chipLabel: { fontSize: 13, fontFamily: FAMILY.medium, color: COLORS.text },
    chipSub: { fontSize: 10, fontFamily: FAMILY.mono, color: COLORS.textMuted },
    chipRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg, flexDirection: "row", alignItems: "center" },
    chipActive: { backgroundColor: "rgba(227, 30, 36, 0.12)", borderColor: "rgba(227, 30, 36, 0.4)" },
    chipCustom: { borderStyle: "dashed", borderColor: COLORS.border },
    chipText: { flexShrink: 1, fontSize: 11, fontFamily: FAMILY.mono, color: COLORS.textSub },
    chipTextActive: { color: COLORS.text, fontFamily: FAMILY.monoBold },

    infoRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 16 },
    infoLabel: { fontSize: 13, fontFamily: FAMILY.medium, color: COLORS.textSub, flex: 1 },
    infoValue: { fontSize: 12, fontFamily: FAMILY.monoBold, color: COLORS.text },

    profileIconWrap: { width: 40, height: 40, borderRadius: RADIUS.pill, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
    profileTitle: { fontSize: 13, fontFamily: FAMILY.bold, color: COLORS.text },
    profileSub: { fontSize: 10, fontFamily: FAMILY.mono, color: COLORS.textSub, marginTop: 2 },
    freezeActionArea: { marginTop: 4 },
    freezeDivider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 20 },
    freezeMainBtn: {
        flexDirection: "row", alignItems: "center", gap: 14,
        paddingVertical: 16, paddingHorizontal: 18,
    },
    freezeMainBtnActive: {
        backgroundColor: "rgba(227, 30, 36, 0.08)",
    },
    freezeIconCircle: {
        width: 36, height: 36, borderRadius: RADIUS.pill, backgroundColor: COLORS.bg,
        alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border,
    },
    freezeActionTitle: {
        fontSize: 12, fontFamily: FAMILY.bold, color: COLORS.text,
    },
    freezeActionSub: {
        fontSize: 10, fontFamily: FAMILY.regular, color: COLORS.textSub, marginTop: 2,
    },
    resetBtn: {
        marginHorizontal: 20, marginTop: 32, paddingVertical: 14,
        borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
        alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8,
        backgroundColor: COLORS.bgCard,
    },
    resetText: { fontSize: 11, fontFamily: FAMILY.medium, color: COLORS.textSub },

    dangerCard: { marginHorizontal: 20, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bgCard, overflow: "hidden" },
    dangerRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 16 },
    dangerDivider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 18 },
    dangerInfo: { flex: 1 },
    dangerLabel: { fontSize: 13, fontFamily: FAMILY.bold, color: COLORS.primary },
    dangerSub: { fontSize: 11, fontFamily: FAMILY.regular, color: COLORS.textSub, marginTop: 2 },

    updateCheckRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 18, paddingVertical: 16 },
    updateCheckText: { fontSize: 13, fontFamily: FAMILY.medium, color: COLORS.text },

    creditWrap: { marginTop: 20, alignItems: "center", paddingHorizontal: 40 },
    creditText: { fontSize: 9, fontFamily: FAMILY.bold, color: COLORS.textMuted, letterSpacing: 1.5, textAlign: "center" },
    creditName: { color: COLORS.primary, fontFamily: FAMILY.bold },
    creditVersion: { fontSize: 8.5, fontFamily: FAMILY.mono, color: COLORS.textMuted, marginTop: 4 },

    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.85)", justifyContent: "flex-end" },
    modalSheet: {
        backgroundColor: "rgba(22, 22, 26, 0.95)", borderTopLeftRadius: 32, borderTopRightRadius: 32,
        padding: 26, paddingBottom: 40,
        borderWidth: 1.2, borderColor: "rgba(255, 255, 255, 0.14)", borderBottomWidth: 0,
        overflow: "hidden",
    },
    modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.2)", alignSelf: "center", marginBottom: 20 },
    modalTitle: { fontSize: 16, fontFamily: FAMILY.bold, color: COLORS.text, letterSpacing: 0.5, marginBottom: 16 },
    legalBody: { fontSize: 12.5, fontFamily: FAMILY.regular, color: COLORS.textSub, lineHeight: 19, marginBottom: 24 },
    modalCloseBtn: { height: 50, borderRadius: RADIUS.pill, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
    modalCloseText: { fontSize: 12, fontFamily: FAMILY.bold, color: "#FFFFFF", letterSpacing: 1 },

    // Voice Picker Row
    voicePickerRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingVertical: 14,
        gap: 12,
        backgroundColor: "rgba(255, 255, 255, 0.02)",
    },
    voicePickerIconBox: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "rgba(227, 30, 36, 0.12)",
        borderWidth: 1,
        borderColor: "rgba(227, 30, 36, 0.3)",
        alignItems: "center",
        justifyContent: "center",
    },
    voicePickerInfo: { flex: 1 },
    voicePickerLabel: {
        fontSize: 12.5,
        fontFamily: FAMILY.bold,
        color: COLORS.text,
        letterSpacing: 0.5,
    },
    voicePickerSub: {
        fontSize: 11,
        fontFamily: FAMILY.mono,
        color: COLORS.textSub,
        marginTop: 2,
    },
    voicePickerAction: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "rgba(255, 255, 255, 0.06)",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: RADIUS.sm,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.1)",
    },
    voicePickerActionText: {
        flexShrink: 1,
        fontSize: 9.5,
        fontFamily: FAMILY.monoBold,
        color: COLORS.textSub,
        letterSpacing: 0.5,
    },
});

/* ── Workout Voice & Audio Settings Modal ───────────────────────── */
function WorkoutVoiceModal({
    visible,
    currentVoice,
    currentVoiceName,
    currentPitch,
    currentRate,
    onClose,
    onSave,
}) {
    const [selectedVoice, setSelectedVoice] = useState(currentVoice || "default");
    const [selectedVoiceName, setSelectedVoiceName] = useState(currentVoiceName || "Device Default");
    const [pitch, setPitch] = useState(currentPitch ?? 1.0);
    const [rate, setRate] = useState(currentRate ?? 0.95);
    const [voices, setVoices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterLang, setFilterLang] = useState("ALL");

    useEffect(() => {
        if (visible) {
            setSelectedVoice(currentVoice || "default");
            setSelectedVoiceName(currentVoiceName || "Device Default");
            setPitch(currentPitch ?? 1.0);
            setRate(currentRate ?? 0.95);
            loadVoices();
        }
    }, [visible, currentVoice, currentVoiceName, currentPitch, currentRate]);

    const loadVoices = async () => {
        setIsLoading(true);
        try {
            // Warm up TTS
            await new Promise((resolve) => {
                Speech.speak(" ", {
                    volume: 0,
                    onDone: resolve,
                    onError: resolve,
                    onStopped: resolve,
                });
                setTimeout(resolve, 1500);
            });

            const avail = await Speech.getAvailableVoicesAsync();
            const filtered = (avail || []).filter(v =>
                v && v.language && (v.language.startsWith('en') || v.language.startsWith('eng'))
            );

            // Deduplicate
            const seen = new Set();
            const unique = [];
            for (const v of filtered) {
                if (!seen.has(v.identifier)) {
                    seen.add(v.identifier);
                    unique.push(v);
                }
            }

            setVoices(unique);
        } catch (e) {
            console.warn("[WorkoutVoiceModal] Error loading voices", e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectVoice = (v) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (v === "default") {
            setSelectedVoice("default");
            setSelectedVoiceName("Device Default");
        } else {
            setSelectedVoice(v.identifier);
            setSelectedVoiceName(v.name || v.identifier);
        }
    };

    const handlePreviewSingle = (v) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const voiceId = v === "default" ? null : v.identifier;
        previewWorkoutVoice(voiceId, pitch, rate);
    };

    const handleMainPreview = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        previewWorkoutVoice(selectedVoice, pitch, rate);
    };

    const handleApply = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onSave(selectedVoice, selectedVoiceName, pitch, rate);
    };

    const displayedVoices = voices.filter(v => {
        if (filterLang === "ALL") return true;
        if (filterLang === "US") return v.language.toLowerCase().includes("us");
        if (filterLang === "GB") return v.language.toLowerCase().includes("gb") || v.language.toLowerCase().includes("uk");
        return !v.language.toLowerCase().includes("us") && !v.language.toLowerCase().includes("gb");
    });

    if (!visible) return null;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={vm.overlay}>
                <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
                <View style={vm.sheet}>
                    {/* macOS Liquid Glass Gradient */}
                    <LinearGradient
                        colors={['rgba(28, 28, 36, 0.98)', 'rgba(14, 14, 18, 0.99)', 'rgba(8, 8, 10, 1)']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0.2, y: 1 }}
                        style={StyleSheet.absoluteFill}
                    />
                    {/* Top Gloss Highlight */}
                    <LinearGradient
                        colors={['rgba(255, 255, 255, 0.16)', 'transparent']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 80 }}
                        pointerEvents="none"
                    />

                    {/* Handle */}
                    <View style={vm.handle} />

                    {/* Header */}
                    <View style={vm.headerRow}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                            <View style={vm.headerIconBox}>
                                <Ionicons name="mic-circle" size={20} color={COLORS.primary} />
                            </View>
                            <View>
                                <Text style={vm.title}>WORKOUT VOICE & AUDIO</Text>
                                <Text style={vm.subtitle}>CUES, TIMERS & PROTOCOL CALLOUTS</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={vm.closeBtn} onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close" size={18} color={COLORS.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }} contentContainerStyle={{ paddingBottom: 20 }}>
                        {/* ── 1. Voice Filter Row ── */}
                        <View style={vm.filterRow}>
                            {[
                                { key: "ALL", label: "ALL VOICES" },
                                { key: "US", label: "ENGLISH (US)" },
                                { key: "GB", label: "ENGLISH (UK)" },
                            ].map((tab) => (
                                <TouchableOpacity
                                    key={tab.key}
                                    style={[vm.filterChip, filterLang === tab.key && vm.filterChipActive]}
                                    onPress={() => setFilterLang(tab.key)}
                                    activeOpacity={0.7}
                                >
                                    <Text style={[vm.filterChipText, filterLang === tab.key && vm.filterChipTextActive]}>
                                        {tab.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* ── 2. Voices List ── */}
                        <View style={vm.voiceListCard}>
                            {/* Device Default Voice Row */}
                            <TouchableOpacity
                                style={[vm.voiceRow, selectedVoice === "default" && vm.voiceRowSelected]}
                                onPress={() => handleSelectVoice("default")}
                                activeOpacity={0.75}
                            >
                                <View style={vm.radioCircle}>
                                    {selectedVoice === "default" && <View style={vm.radioInner} />}
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={[vm.voiceName, selectedVoice === "default" && { color: "#FFFFFF" }]}>
                                        Device Default Voice
                                    </Text>
                                    <Text style={vm.voiceMeta}>SYSTEM DEFAULT ENGINE</Text>
                                </View>
                                <TouchableOpacity
                                    style={vm.previewVoiceSmallBtn}
                                    onPress={() => handlePreviewSingle("default")}
                                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                >
                                    <Ionicons name="volume-high-outline" size={15} color={COLORS.primary} />
                                </TouchableOpacity>
                            </TouchableOpacity>

                            {isLoading ? (
                                <View style={vm.loadingBox}>
                                    <ActivityIndicator size="small" color={COLORS.primary} />
                                    <Text style={vm.loadingText}>Fetching available speech voices...</Text>
                                </View>
                            ) : (
                                displayedVoices.map((v) => {
                                    const isSelected = selectedVoice === v.identifier;
                                    return (
                                        <TouchableOpacity
                                            key={v.identifier}
                                            style={[vm.voiceRow, isSelected && vm.voiceRowSelected]}
                                            onPress={() => handleSelectVoice(v)}
                                            activeOpacity={0.75}
                                        >
                                            <View style={vm.radioCircle}>
                                                {isSelected && <View style={vm.radioInner} />}
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[vm.voiceName, isSelected && { color: "#FFFFFF" }]} numberOfLines={1}>
                                                    {v.name || v.identifier}
                                                </Text>
                                                <Text style={vm.voiceMeta}>
                                                    {(v.language || "EN").toUpperCase()} {v.quality ? `· ${v.quality.toUpperCase()}` : ""}
                                                </Text>
                                            </View>
                                            <TouchableOpacity
                                                style={vm.previewVoiceSmallBtn}
                                                onPress={() => handlePreviewSingle(v)}
                                                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                            >
                                                <Ionicons name="volume-high-outline" size={15} color={COLORS.primary} />
                                            </TouchableOpacity>
                                        </TouchableOpacity>
                                    );
                                })
                            )}
                        </View>

                        {/* ── 3. Voice Pitch Selector ── */}
                        <Text style={vm.sectionLabel}>VOICE TONE / PITCH</Text>
                        <View style={vm.chipRow}>
                            {[
                                { label: "Deep", val: 0.85 },
                                { label: "Balanced", val: 1.0 },
                                { label: "Bright", val: 1.15 },
                            ].map((p) => {
                                const active = Math.abs(pitch - p.val) < 0.05;
                                return (
                                    <TouchableOpacity
                                        key={p.label}
                                        style={[vm.adjustChip, active && vm.adjustChipActive]}
                                        onPress={() => setPitch(p.val)}
                                        activeOpacity={0.75}
                                    >
                                        <Text style={[vm.adjustChipText, active && vm.adjustChipTextActive]}>
                                            {p.label} ({p.val}x)
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* ── 4. Voice Speed Selector ── */}
                        <Text style={vm.sectionLabel}>SPEECH PACE / SPEED</Text>
                        <View style={vm.chipRow}>
                            {[
                                { label: "Steady", val: 0.85 },
                                { label: "Standard", val: 0.95 },
                                { label: "Energetic", val: 1.10 },
                            ].map((r) => {
                                const active = Math.abs(rate - r.val) < 0.05;
                                return (
                                    <TouchableOpacity
                                        key={r.label}
                                        style={[vm.adjustChip, active && vm.adjustChipActive]}
                                        onPress={() => setRate(r.val)}
                                        activeOpacity={0.75}
                                    >
                                        <Text style={[vm.adjustChipText, active && vm.adjustChipTextActive]}>
                                            {r.label} ({r.val}x)
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* ── 5. Live Audio Test Banner ── */}
                        <TouchableOpacity style={vm.previewBanner} onPress={handleMainPreview} activeOpacity={0.8}>
                            <Ionicons name="volume-high" size={17} color={COLORS.primary} style={{ marginRight: 8 }} />
                            <Text style={vm.previewBannerText}>TEST WORKOUT CUE ("3… 2… 1… GO!")</Text>
                        </TouchableOpacity>
                    </ScrollView>

                    {/* Apply Button */}
                    <TouchableOpacity style={vm.applyBtn} onPress={handleApply} activeOpacity={0.85}>
                        <LinearGradient
                            colors={[COLORS.primary, "#8B0000"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={StyleSheet.absoluteFill}
                        />
                        <Ionicons name="checkmark-circle" size={16} color="#FFF" style={{ marginRight: 6 }} />
                        <Text style={vm.applyBtnText}>APPLY WORKOUT VOICE</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const vm = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.85)", justifyContent: "flex-end" },
    sheet: {
        backgroundColor: "#16161D",
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 22,
        paddingTop: 16,
        paddingBottom: 36,
        borderWidth: 1.2,
        borderColor: "rgba(255, 255, 255, 0.16)",
        borderBottomWidth: 0,
        overflow: "hidden",
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: "rgba(255,255,255,0.2)",
        alignSelf: "center",
        marginBottom: 14,
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingBottom: 14,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255, 255, 255, 0.08)",
        marginBottom: 14,
    },
    headerIconBox: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "rgba(227, 30, 36, 0.15)",
        borderWidth: 1,
        borderColor: "rgba(227, 30, 36, 0.35)",
        alignItems: "center",
        justifyContent: "center",
    },
    title: {
        fontSize: 12.5,
        fontFamily: FAMILY.bold,
        color: "#FFFFFF",
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 8.5,
        fontFamily: FAMILY.monoBold,
        color: COLORS.textMuted,
        letterSpacing: 0.8,
        marginTop: 1,
    },
    closeBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "rgba(255, 255, 255, 0.08)",
        alignItems: "center",
        justifyContent: "center",
    },

    filterRow: {
        flexDirection: "row",
        gap: 6,
        marginBottom: 12,
    },
    filterChip: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: RADIUS.pill,
        backgroundColor: "rgba(255, 255, 255, 0.04)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.08)",
    },
    filterChipActive: {
        backgroundColor: "rgba(227, 30, 36, 0.15)",
        borderColor: "rgba(227, 30, 36, 0.4)",
    },
    filterChipText: {
        fontSize: 9,
        fontFamily: FAMILY.monoBold,
        color: COLORS.textMuted,
        letterSpacing: 0.5,
    },
    filterChipTextActive: {
        color: "#FFFFFF",
    },

    voiceListCard: {
        backgroundColor: "rgba(0, 0, 0, 0.35)",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.08)",
        overflow: "hidden",
        marginBottom: 16,
    },
    voiceRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 11,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255, 255, 255, 0.05)",
    },
    voiceRowSelected: {
        backgroundColor: "rgba(227, 30, 36, 0.09)",
    },
    radioCircle: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1.5,
        borderColor: "rgba(255, 255, 255, 0.25)",
        alignItems: "center",
        justifyContent: "center",
    },
    radioInner: {
        width: 9,
        height: 9,
        borderRadius: 4.5,
        backgroundColor: COLORS.primary,
    },
    voiceName: {
        fontSize: 13,
        fontFamily: FAMILY.bold,
        color: COLORS.textSub,
    },
    voiceMeta: {
        fontSize: 9,
        fontFamily: FAMILY.mono,
        color: COLORS.textMuted,
        marginTop: 2,
    },
    previewVoiceSmallBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "rgba(255, 255, 255, 0.06)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.1)",
        alignItems: "center",
        justifyContent: "center",
    },

    loadingBox: {
        padding: 20,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    loadingText: {
        fontSize: 10,
        fontFamily: FAMILY.mono,
        color: COLORS.textMuted,
    },

    sectionLabel: {
        fontSize: 9.5,
        fontFamily: FAMILY.bold,
        color: COLORS.textMuted,
        letterSpacing: 1,
        marginBottom: 8,
    },
    chipRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 16,
    },
    adjustChip: {
        flex: 1,
        paddingVertical: 9,
        alignItems: "center",
        borderRadius: 12,
        backgroundColor: "rgba(255, 255, 255, 0.04)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.08)",
    },
    adjustChipActive: {
        backgroundColor: "rgba(227, 30, 36, 0.12)",
        borderColor: "rgba(227, 30, 36, 0.4)",
    },
    adjustChipText: {
        fontSize: 10.5,
        fontFamily: FAMILY.mono,
        color: COLORS.textSub,
    },
    adjustChipTextActive: {
        color: "#FFFFFF",
        fontFamily: FAMILY.monoBold,
    },

    previewBanner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(227, 30, 36, 0.08)",
        paddingVertical: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "rgba(227, 30, 36, 0.25)",
        marginTop: 4,
    },
    previewBannerText: {
        fontSize: 10.5,
        fontFamily: FAMILY.monoBold,
        color: "#FFFFFF",
        letterSpacing: 0.5,
    },

    applyBtn: {
        height: 48,
        borderRadius: RADIUS.pill,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        overflow: "hidden",
        marginTop: 10,
    },
    applyBtnText: {
        fontSize: 12,
        fontFamily: FAMILY.bold,
        color: "#FFFFFF",
        letterSpacing: 1,
    },
});
