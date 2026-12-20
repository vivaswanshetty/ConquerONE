import { dayKey, shiftDay, formatDay } from "./streak.js";

// Small, offline nearest-neighbour classifier. Examples are bundled with the
// app. The model chooses a topic, never a weight, record or readiness score.
const examples = {
    today: ["how am i doing today", "what should i train", "workout today", "today plan", "next workout", "what do i do at the gym", "session today", "what is on the schedule"],
    week: ["what should i focus on this week", "weekly recap", "last seven days", "week summary", "my weekly progress", "how many sessions this week", "review my week"],
    split: ["training split", "weekly schedule", "show my program", "all workout days", "weekly routine", "my workout plan"],
    pr: ["should i push for a pr today", "try a personal best", "go heavier", "increase my weight", "am i ready for a record", "should i add more weight"],
    why: ["why did the app recommend this", "why", "explain the recommendation", "what is the reason", "why this suggestion"],
    progress: ["which exercises are progressing fastest", "fastest growing lifts", "show my progress", "progression", "am i improving", "which lifts improved"],
    stalls: ["my lifts are stuck", "plateau", "which movements stalled", "not improving", "stagnant exercises"],
    recovery: ["how is my recovery and acwr", "training load", "how recovered am i", "am i ready to train", "readiness", "fatigue", "i am tired", "should i rest", "acwr"],
    streak: ["what is my streak", "how can i freeze my streak", "taking a break", "exams", "pause my streak", "streak freeze"],
    last: ["last workout", "what did i lift last time", "most recent session", "yesterday", "training history", "last log"],
    stronger: ["how do i get stronger", "build strength", "progressive overload", "more strength", "stronger lifts", "build muscle"],
    motivation: ["give me motivation", "motivate me", "unmotivated", "no motivation", "inspire me"],
    bodyweight: ["what is my weight", "body weight", "how much do i weigh", "bodyweight"],
    records: ["show my prs", "my records", "personal bests", "list personal records", "my pr"],
    help: ["hi", "hello", "hey coach", "help", "what can you do"],
};

const normalize = text => String(text || "").toLowerCase()
    .replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const stopWords = new Set("a an at the i is im my me are am for can should of to and on it do did how what which you".split(" "));
function features(text) {
    const words = normalize(text).split(" ").filter(word => word && !stopWords.has(word));
    const values = new Map();
    for (const word of words) {
        values.set(word, 1);
        // Character trigrams help with typos and related forms like recover/recovery.
        for (let i = 0; i <= word.length - 3; i++) values.set("#" + word.slice(i, i + 3), 0.25);
    }
    return values;
}

function train(samples) {
    const docs = Object.entries(samples).flatMap(([intent, phrases]) =>
        phrases.map(text => ({ intent, vector: features(text) })));
    const frequency = new Map();
    for (const { vector } of docs) {
        for (const term of vector.keys()) frequency.set(term, (frequency.get(term) || 0) + 1);
    }
    function weight(vector) {
        let norm = 0;
        for (const [term, value] of vector) {
            const score = value * (1 + Math.log((docs.length + 1) / (1 + (frequency.get(term) || 0))));
            norm += score * score;
            vector.set(term, score);
        }
        for (const [term, value] of vector) vector.set(term, value / Math.sqrt(norm));
        return vector;
    }
    docs.forEach(doc => weight(doc.vector));
    return text => {
        const query = weight(features(text));
        let best = 0.31;
        let result = "help";
        for (const { intent, vector } of docs) {
            let similarity = 0;
            for (const [term, score] of vector) similarity += score * (query.get(term) || 0);
            if (similarity > best) {
                best = similarity;
                result = intent;
            }
        }
        return result;
    };
}

const classify = train(examples);
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const list = lines => lines.filter(Boolean).join("\n");
const plural = (n, noun) => n + " " + noun + (n === 1 ? "" : "s");
const weight = (kg, unit) => unit === "lbs" ? (kg * 2.20462).toFixed(1) + " lbs" : kg + " kg";
const setTarget = ex => {
    const target = ex.type === "timer" ? ex.repRange || ex.activeTimeSec + "s"
        : [ex.repRange || ex.reps, "reps"].filter(Boolean).join(" ");
    return [ex.sets && plural(ex.sets, "set"), target, ex.unilateral && "each side"].filter(Boolean).join(" · ");
};
const moveName = text => normalize(text).replace(/\b(rdl|rdls)\b/g, "romanian deadlift")
    .replace(/\b(flies|flyes)\b/g, "fly").replace(/\bpullups?\b/g, "pull ups")
    .replace(/\bohp\b/g, "overhead press").replace(/\bdb\b/g, "dumbbell")
    .replace(/\b(pull down|pull downs)\b/g, "pulldown").replace(/\b(curl|row|squat|pulldown|deadlift|press|fly|raise)s\b/g, "$1");

function findExercise(query, exercises) {
    const words = new Set(moveName(query).split(" "));
    let best = 0;
    let result;
    for (const exercise of exercises) {
        const name = [...new Set(moveName(exercise.name).split(" "))].filter(word => !["or", "to", "the"].includes(word));
        const matched = name.filter(word => words.has(word));
        if (matched.length < 2 && !/^(squat|deadlift|pulldown|bench)$/.test(matched[0])) continue;
        const score = matched.length + matched.length / name.length;
        if (score > best) {
            best = score;
            result = exercise;
        }
    }
    return result;
}

function personalBest(record, unit) {
    const best = record?.bestTimedDurationSec || record?.bestMachine || record?.bestFreeWeight
        || record?.bestWeightedBW || record?.bestBodyweightReps || record?.bestAssisted || record;
    if (!best) return "";
    if (best.durationSec) return best.durationSec + "s";
    const kg = best.addedWeightKg ?? best.weightKg;
    const load = kg > 0 && (best.addedWeightKg ? "+" : "") + weight(kg, unit)
        + (best === record.bestAssisted || best.loadType === "assisted_bodyweight" ? " assistance" : "");
    return [load, best.reps && plural(best.reps, "rep")].filter(Boolean).join(" × ");
}

function exerciseAnswer(ex, query, context) {
    const name = "**" + ex.name + "**";
    if (/\b(prs?|records?|best)\b/.test(query)) {
        const value = personalBest(context.records?.[ex.name], context.unit);
        return name + "\n" + (value ? "Personal best · " + value : "No personal record saved yet. Log a set in your workout to establish one.");
    }
    if (/\b(last|previous|history)\b/.test(query)) {
        for (const session of context.sessions || []) {
            const sets = (session.exercises || []).filter(item => item.name === ex.name && !item.skipped)
                .flatMap(item => item.loggedSets || item.logs || [])
                .filter(set => set && !set.skipped && set.completed !== false && (set.reps || set.durationSec));
            if (sets.length) {
                const values = sets.map(set => set.durationSec ? set.durationSec + "s" :
                    (set.weightKg > 0 ? weight(set.weightKg, context.unit) + " × " : "") + set.reps + " reps");
                return list([name, formatDay(session.date), ...values.map(v => "- " + v)]);
            }
        }
        return name + "\nNo previous sets logged for this exercise.";
    }
    return list([name, setTarget(ex), ex.restTimeSec && ex.restTimeSec + "s rest between sets",
        ex.equipment, ...(ex.tips || []).slice(0, 3).map(tip => "- " + tip)]);
}

function showDay(day, protectedDay) {
    const heading = "**" + (day?.dayName || "Training") + " · " + (day?.target || "Rest") + "**";
    if (day?.isRest || !day?.exercises?.length) return heading + "\nNo training session scheduled.";
    return list([heading, protectedDay && "Streak protected. Training is optional.",
        ...day.exercises.map(ex => "- " + ex.name + " · " + setTarget(ex))]);
}

const help = "I can check your plan, logged sets and recovery. Try “What’s my workout tomorrow?”, “Show my weekly recap” or “How do I do a cable spider curl?”";

export function coachReply(message, messages, context) {
    const { days, sessions = [], today = dayKey(), freezes = [], readiness } = context;
    const query = normalize(message);
    if (/\b(pain|painful|injury|injured|hurts?|dizzy|dizziness|faint|swelling|numbness|diagnose|medication)\b/.test(query)) {
        return "I can help with workout logs, but I can’t assess symptoms or injuries. Please ask a healthcare professional before continuing.";
    }
    const date = new Date(today + "T12:00:00");
    const todayNum = date.getDay() || 7;
    const scheduled = n => days.find(day => day.day === n || day.dayOfWeek === n % 7);
    const protectedToday = freezes.includes(today);
    const exercises = days.flatMap(day => day.exercises || []);
    const direct = findExercise(query, exercises);
    if (direct) return exerciseAnswer(direct, query, context);
    if (/\b(it|that|this|sets|reps|form|rest time|last time|my pr)\b/.test(query) && !/\b(today|app|week|recommend)\b/.test(query)) {
        const previous = messages?.filter(m => m.role === "user").at(-1);
        const ex = findExercise(previous?.content, exercises);
        if (ex) return exerciseAnswer(ex, query, context);
    }
    const intent = classify(query);
    if (intent === "streak" && /\b(streak|freeze|exams|break)\b/.test(query)) {
        return list([context.streak != null && "**" + plural(context.streak, "day") + " on your streak**",
            protectedToday && "Today is protected.", "Tap Streak on Home, then Streak freeze. Choose a start date and the number of days."]);
    }
    const yesterday = /\byesterday\b/.test(query);
    const weekday = weekdays.findIndex(name => query.split(" ").includes(name.toLowerCase()));
    const numbered = query.match(/\bday 0?([1-7])\b/);
    const tomorrow = /\btomorrow\b/.test(query);
    if (weekday !== -1 || numbered || tomorrow) {
        const n = tomorrow ? todayNum % 7 + 1 : numbered ? Number(numbered[1]) : weekday || 7;
        const day = scheduled(n) || { dayName: weekdays[n % 7] };
        return showDay(day, freezes.includes(shiftDay(today, (n - todayNum + 7) % 7)));
    }
    const target = days.find(day => normalize(day.target).split(" ").some(word =>
        word.length >= 3 && (query.includes(word + " day") || query.includes(word + " workout")
            || query === "train " + word || query === word)));
    if (target) return showDay(target, freezes.includes(shiftDay(today, (target.day - todayNum + 7) % 7)));
    const checkIn = readiness != null ? "Today’s check-in · " + readiness + "/100" : "For a readiness score, open Training review on Home and check in.";
    const plan = scheduled(todayNum);
    const done = sessions.some(s => s.date === today);
    const rest = !plan?.exercises?.length || plan.isRest;
    switch (yesterday ? "last" : intent) {
        case "bodyweight":
            return context.latestBodyweight > 0 ? "Last recorded body weight · " + weight(context.latestBodyweight, context.unit)
                : "Log your weight in Progress → Body to track it here.";
        case "records": {
            const results = Object.entries(context.records || {}).map(([name, record]) => {
                const value = personalBest(record, context.unit);
                return value && "- " + name + " · " + value;
            }).filter(Boolean);
            if (!results.length) return "No records saved yet. Log a set to start tracking personal bests.";
            return list(["**Personal records**", ...results.slice(0, 5), results.length > 5 && "See all records in Progress → Personal records."]);
        }
        case "motivation":
            if (done) return "You showed up today. Take a moment to note one thing that went well in your session.";
            if (protectedToday || rest) return "Rest is part of your plan. Look at tomorrow’s workout when you’re ready.";
            return "Start with one small task. Open " + plan.target + " and review the first exercise, " + plan.exercises[0].name + ".";
        case "stronger":
            return list(["**Track one lift at a time**",
                "Pick a lift and log the weight and reps for each set. Compare the same exercise across sessions with consistent technique.",
                "Open Progress → Strength by exercise for your trend, or ask me for your last set by name."]);
        case "today":
            return list([done && "You’ve already logged a session today.", showDay(plan || { dayName: weekdays[date.getDay()] }, protectedToday), checkIn]);
        case "split":
            return list(weekdays.slice(1).concat("Sunday").map((label, i) => "- " + label + " · " + (scheduled(i + 1)?.target || "Rest")));
        case "week": {
            const weekly = context.weekly;
            const count = sessions.filter(s => s.date >= shiftDay(today, -6)).length;
            return list(["**Last 7 days**", plural(count, "session") + " logged",
                count && weekly && plural(weekly.volume.totalWorkingSets, "working set") + " · " + plural(weekly.performance.newPRCount, "new record"),
                count && weekly ? weekly.nextWeekFocus : "Log your next session to start tracking trends."]);
        }
        case "last": {
            const last = yesterday ? sessions.find(s => s.date === shiftDay(today, -1)) : sessions[0];
            if (yesterday && !last) return "No workout logged yesterday.";
            return last ? list(["**" + (last.target || "Workout") + "** · " + formatDay(last.date),
                ...[...new Set((last.exercises || []).filter(e => !e.skipped).map(e => e.name))].map(name => "- " + name)])
                : "No sessions logged yet. Ask for today’s workout to see your plan.";
        }
        case "pr": {
            if (done || protectedToday || rest) return done ? "You already logged a workout today. Check Progress → Personal records for your results." :
                "Today is a rest or protected day. You can save a record attempt for your next scheduled session.";
            const command = context.command;
            if (!command?.primeTarget || !sessions.length) return "I need a previous performance to compare against. Log your sets first, then ask about a specific lift.";
            return list([checkIn, "**" + command.primeTarget.exerciseName + "**", command.primeTarget.reason,
                "Check your last logged set before choosing a target. A readiness score alone can’t tell you whether to try a record."]);
        }
        case "why": {
            if (protectedToday) return "Your streak freeze covers today. You can take the day off without breaking your streak.";
            const command = context.command;
            return list([command?.headline, ...(command?.reasons || []).map(reason => "- " + reason)]) || checkIn;
        }
        case "progress":
        case "stalls": {
            const trends = context.trends;
            const stalled = intent === "stalls";
            const items = stalled ? trends?.plateauRiskMovements : trends?.topProgressingMovements?.filter(t => t.slopePerWeek > 0);
            if (!items?.length) return stalled ? "No plateau flags in your available logs." :
                "I don’t see a rising trend yet. Log comparable sets for the same exercise across multiple sessions.";
            return list([stalled ? "**Movements to review**" : "**Rising trends**", ...items.slice(0, 3).map(t =>
                "- " + t.exerciseName + " · " + (stalled ? t.riskLevel.toLowerCase().replace(/_/g, " ") : "+" + Number(t.slopePerWeek.toFixed(2)) + " " + t.metricUnit + " per week"))]);
        }
        case "recovery": {
            const load = context.command?.supportingMetrics;
            return list([checkIn, load?.chronicLoad > 0 && Number.isFinite(load.acwr)
                ? "Recent workload divided by baseline workload (ACWR) · " + load.acwr.toFixed(2)
                : "There’s no workload baseline for a ratio yet.",
                "Open Recovery on Home to see the last logged sets for each muscle."]);
        }
        default: return help;
    }
}
