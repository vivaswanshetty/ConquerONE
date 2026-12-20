// Workout data mapped directly from Vivaswan's Elite Gym Plan PDF

export const WORKOUT_PLAN = [
    {
        day: 1,
        target: "Chest + Triceps",
        dayName: "Monday",
        emoji: "💪",
        color: "#E31E24",
        gradient: ["#E31E24", "#7A1013"],
        headerImage: require("../../assets/chest_header_premium.png"),
        focus: "Barbell Bench Press is the anchor. Build the entire session around it.",
        exercises: [
            {
                name: "Barbell Bench Press",
                category: "free_weight",
                muscleGroup: "Chest",
                sets: 5,
                type: "reps",
                repRange: "5·5·6·8·10",
                activeTimeSec: 45,
                restTimeSec: 180,
                primaryTarget: "Mid Chest",
                image: null,
                tips: [
                    "Feet flat, arch back slightly, pinch shoulder blades.",
                    "Bar touches mid-chest controlled, press up explosively.",
                    "Start with the bar and work up. Your #1 chest builder for life."
                ],
                equipment: "Barbell",
                unilateral: false,
                tag: "MAIN COMPOUND"
            },
            {
                name: "Incline Dumbbell Press",
                category: "free_weight",
                muscleGroup: "Chest",
                sets: 4,
                type: "reps",
                repRange: "8-12",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Upper Chest",
                image: null,
                tips: [
                    "Bench at 30–45°. Full stretch at bottom.",
                    "Upper chest is the most visible from the front.",
                    "Maintain a controlled tempo throughout."
                ],
                equipment: "Dumbbells",
                unilateral: false,
                tag: "UPPER CHEST"
            },
            {
                name: "Cable Crossover — High to Low",
                category: "machine",
                muscleGroup: "Chest",
                sets: 3,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Lower + Inner Chest",
                image: null,
                tips: [
                    "Cables at top, step forward, pull down and across.",
                    "Constant tension. Better than machine chest press.",
                    "Squeeze hard at peak contraction."
                ],
                equipment: "Cable Machine",
                unilateral: false,
                tag: "LOWER + INNER CHEST"
            },
            {
                name: "Cable Fly — Low to High",
                category: "machine",
                muscleGroup: "Chest",
                sets: 3,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Upper + Inner Chest",
                tips: [
                    "Cables at bottom, pull upward and across.",
                    "Great pump finisher for inner and upper chest.",
                    "Maintain constant tension throughout the arc."
                ],
                equipment: "Cable Machine",
                unilateral: false,
                tag: "UPPER + INNER CHEST"
            },
            {
                name: "Cable Tricep Pushdown — Rope",
                category: "machine",
                muscleGroup: "Triceps",
                sets: 4,
                type: "reps",
                repRange: "10-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Triceps (Lateral Head)",
                image: null,
                tips: [
                    "Elbows glued to sides. Flare rope outward at bottom.",
                    "Triceps = 2/3 of arm size — they matter more than biceps.",
                    "Control the return to 90 degrees."
                ],
                equipment: "Cable Machine",
                unilateral: false,
                tag: "TRICEP LATERAL HEAD"
            },
            {
                name: "Overhead Cable Tricep Extension",
                category: "machine",
                muscleGroup: "Triceps",
                sets: 3,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Triceps (Long Head)",
                image: null,
                tips: [
                    "Face away from cable, arms overhead.",
                    "Long head only fully stretches overhead — it's the biggest tricep head.",
                    "Control the stretch at the bottom before extending."
                ],
                equipment: "Cable Machine",
                unilateral: false,
                tag: "TRICEP LONG HEAD"
            }
        ]
    },
    {
        day: 2,
        target: "Back + Biceps + Forearms",
        dayName: "Tuesday",
        emoji: "🏋️",
        color: "#5856D6",
        gradient: ["#5856D6", "#2B2A6B"],
        headerImage: require("../../assets/back_header_premium.png"),
        focus: "Start with the chest-supported machine row. Keep your chest against the pad and control each return.",
        exercises: [
            {
                name: "Chest-Supported Machine Row",
                category: "machine",
                muscleGroup: "Back",
                sets: 5,
                type: "reps",
                repRange: "5·5·6·8·10",
                activeTimeSec: 45,
                restTimeSec: 180,
                primaryTarget: "Mid Back & Lats",
                image: null,
                tips: [
                    "Adjust the seat so your chest rests against the pad and both feet are planted.",
                    "Pull the handles toward your ribs without lifting your chest off the pad.",
                    "Reach forward slowly until your arms are extended."
                ],
                equipment: "Chest-Supported Row Machine",
                unilateral: false,
                tag: "MAIN COMPOUND"
            },
            {
                name: "Lat Pulldown — Wide Grip",
                category: "machine",
                muscleGroup: "Back",
                sets: 4,
                type: "reps",
                repRange: "8-12",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Lats (Width)",
                image: null,
                tips: [
                    "Pull to upper chest, elbows drive DOWN not back.",
                    "V-taper comes from lats. Full stretch at top.",
                    "Hold contraction for 2 extra seconds on last set for forearms."
                ],
                equipment: "Lat Pulldown Machine",
                unilateral: false,
                tag: "LAT WIDTH"
            },
            {
                name: "Seated Cable Row — Close Grip",
                category: "machine",
                muscleGroup: "Back",
                sets: 4,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Mid Back Thickness",
                image: null,
                tips: [
                    "Pull to belly button, squeeze blades hard together.",
                    "Builds 3D mid-back thickness.",
                    "Hold 2 sec at the end of every rep."
                ],
                equipment: "Cable Row Machine",
                unilateral: false,
                tag: "MID BACK THICKNESS"
            },
            {
                name: "Bench Supported Single Arm Cable Lat Pulldown",
                category: "machine",
                muscleGroup: "Back",
                sets: 3,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Lats",
                image: null,
                tips: [
                    "Face the high pulley with your chest supported on an incline bench.",
                    "Pull the handle down with one arm, driving your elbow toward your hip.",
                    "Keep your chest on the bench as you slowly reach back up."
                ],
                equipment: "Cable Machine + Incline Bench",
                unilateral: true,
                tag: "LATS"
            },
            {
                name: "Face Pulls — Cable",
                category: "machine",
                muscleGroup: "Shoulders",
                sets: 3,
                type: "reps",
                repRange: "15-20",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Rear Delts & Posture",
                image: null,
                tips: [
                    "Cable at face height, pull to ears, externally rotate.",
                    "Best exercise for posture + long-term shoulder health.",
                    "Squeeze rear delts hard at peak contraction."
                ],
                equipment: "Cable Machine",
                unilateral: false,
                tag: "REAR DELT + HEALTH"
            },
            {
                name: "EZ Bar Bicep Curl",
                category: "free_weight",
                muscleGroup: "Biceps",
                sets: 4,
                type: "reps",
                repRange: "8-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Bicep Peak",
                image: null,
                tips: [
                    "Control the negative (lower in 3 sec) — biceps grow more on the way down.",
                    "EZ bar is much easier on wrists than straight bar.",
                    "Do not swing your torso."
                ],
                equipment: "EZ Bar",
                unilateral: false,
                tag: "BICEP PEAK"
            },
            {
                name: "Cable Reverse Wrist Curl",
                category: "machine",
                muscleGroup: "Forearms",
                sets: 4,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Wrist Extensors",
                image: null,
                tips: [
                    "Face a low pulley and hold a short bar with your palms down.",
                    "Rest your forearms on your thighs with your wrists just past your knees.",
                    "Lift your knuckles, then lower slowly. Keep your forearms still."
                ],
                equipment: "Low Cable + Straight Bar",
                unilateral: false,
                tag: "FOREARM — EXTENSORS"
            },
            {
                name: "Dead Hang",
                category: "timed",
                muscleGroup: "Forearms",
                sets: 3,
                type: "timer",
                repRange: "30–45 sec",
                activeTimeSec: 45,
                restTimeSec: 45,
                primaryTarget: "Grip Strength & Forearm Flexors",
                image: null,
                tips: [
                    "FOREARM FINISHER. Hang from pull-up bar, fully relax hands.",
                    "Builds grip strength + stretches forearm flexors hard.",
                    "Decompresses spine and increases crushing grip endurance."
                ],
                equipment: "Pull-up Bar",
                unilateral: false,
                tag: "FOREARM — GRIP + STRETCH"
            }
        ]
    },
    {
        day: 3,
        target: "Shoulders + Abs",
        dayName: "Wednesday",
        emoji: "⚡",
        color: "#FF9500",
        gradient: ["#FF9500", "#7A4700"],
        headerImage: require("../../assets/shoulders_header_premium.png"),
        focus: "Overhead Press first, always. Shoulder width is the fastest visual transformation at your frame.",
        exercises: [
            {
                name: "Barbell Overhead Press (OHP)",
                category: "free_weight",
                muscleGroup: "Shoulders",
                sets: 5,
                type: "reps",
                repRange: "5·5·6·8·10",
                activeTimeSec: 45,
                restTimeSec: 180,
                primaryTarget: "Shoulders (Full)",
                image: null,
                tips: [
                    "Standing is harder and better. Bar starts at collarbone, press straight up.",
                    "The king of shoulder exercises.",
                    "Push your head slightly forward at the top (lockout)."
                ],
                equipment: "Barbell",
                unilateral: false,
                tag: "MAIN COMPOUND"
            },
            {
                name: "Dumbbell Lateral Raise",
                category: "free_weight",
                muscleGroup: "Shoulders",
                sets: 4,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Shoulder Width",
                image: null,
                tips: [
                    "Slight forward lean, lead with elbows.",
                    "THIS is what gives you width.",
                    "No momentum — ruins the entire movement."
                ],
                equipment: "Dumbbells",
                unilateral: false,
                tag: "SHOULDER WIDTH"
            },
            {
                name: "Cable Lateral Raise",
                category: "machine",
                muscleGroup: "Shoulders",
                sets: 3,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Lateral Deltoids (Constant Tension)",
                image: null,
                tips: [
                    "Cross-body cable, raise away.",
                    "Keeps tension at the bottom unlike dumbbells.",
                    "Control the eccentric descent."
                ],
                equipment: "Cable Machine",
                unilateral: true,
                tag: "WIDTH + CONSTANT TENSION"
            },
            {
                name: "Rear Delt Fly — Pec Deck Reverse",
                category: "machine",
                muscleGroup: "Shoulders",
                sets: 4,
                type: "reps",
                repRange: "15-20",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Rear Delts",
                image: null,
                tips: [
                    "Sit facing pec deck backwards.",
                    "Rear delts make shoulders look full from side and back. Most neglected muscle.",
                    "Lead with elbows, squeeze upper back."
                ],
                equipment: "Pec Deck Machine",
                unilateral: false,
                tag: "REAR DELT"
            },
            {
                name: "Hanging Leg Raise",
                category: "bodyweight",
                muscleGroup: "Core",
                sets: 4,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Lower Abs",
                image: null,
                tips: [
                    "Hang from pull-up bar, raise legs to 90° without swinging.",
                    "Single best lower ab exercise.",
                    "Curl pelvis upward at top for maximum contraction."
                ],
                equipment: "Pull-up Bar",
                unilateral: false,
                tag: "LOWER ABS"
            },
            {
                name: "Decline Crunches",
                category: "bodyweight",
                muscleGroup: "Core",
                sets: 3,
                type: "reps",
                repRange: "15-20",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Upper Abs",
                image: null,
                tips: [
                    "Secure your feet under the rollers and lie back on the decline bench.",
                    "Curl your shoulders off the bench, drawing your ribs toward your hips.",
                    "Lower slowly and keep your neck relaxed."
                ],
                equipment: "Decline Bench",
                unilateral: false,
                tag: "UPPER ABS"
            }
        ]
    },
    {
        day: 4,
        target: "Legs",
        dayName: "Thursday",
        emoji: "🦵",
        color: "#FF2D55",
        gradient: ["#FF2D55", "#7A1528"],
        headerImage: require("../../assets/legs_header_premium.png"),
        focus: "Barbell Squat is the most important exercise in this entire plan. Full depth or it doesn't count.",
        exercises: [
            {
                name: "Barbell Back Squat",
                category: "free_weight",
                muscleGroup: "Quads",
                sets: 5,
                type: "reps",
                repRange: "5·5·6·8·10",
                activeTimeSec: 45,
                restTimeSec: 180,
                primaryTarget: "Quads & Glutes",
                image: null,
                tips: [
                    "Bar on upper traps, chest up, knees track toes, BELOW PARALLEL.",
                    "Full depth raises testosterone system-wide.",
                    "Never skip legs. Squats trigger systemic growth."
                ],
                equipment: "Barbell",
                unilateral: false,
                tag: "KING OF ALL LIFTS"
            },
            {
                name: "Romanian Deadlift",
                category: "free_weight",
                muscleGroup: "Hamstrings",
                sets: 4,
                type: "reps",
                repRange: "8-10",
                activeTimeSec: 45,
                restTimeSec: 120,
                primaryTarget: "Hamstrings",
                image: null,
                tips: [
                    "Bar drags down your legs, hinge at hips, feel the hamstring stretch, drive hips through at the top.",
                    "Keep a flat back throughout.",
                    "Push hips back as far as possible."
                ],
                equipment: "Barbell",
                unilateral: false,
                tag: "HAMSTRINGS"
            },
            {
                name: "Leg Press",
                category: "machine",
                muscleGroup: "Quads",
                sets: 3,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Quad Volume",
                image: null,
                tips: [
                    "Feet shoulder width, don't let knees cave, go to at least 90°.",
                    "Drop set on last set.",
                    "Drive through mid-foot and heels."
                ],
                equipment: "Leg Press Machine",
                unilateral: false,
                tag: "QUAD VOLUME"
            },
            {
                name: "Leg Curl — Lying Machine",
                category: "machine",
                muscleGroup: "Hamstrings",
                sets: 3,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Hamstrings",
                image: null,
                tips: [
                    "Curl explosively, lower slowly in 3 sec.",
                    "The slow negative is where hamstrings actually grow.",
                    "Keep hips anchored to pad."
                ],
                equipment: "Lying Leg Curl Machine",
                unilateral: false,
                tag: "HAMSTRINGS"
            },
            {
                name: "Leg Extension",
                category: "machine",
                muscleGroup: "Quads",
                sets: 3,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Quad Isolation",
                image: null,
                tips: [
                    "Full extension, squeeze at top for 1 second.",
                    "Builds quad definition and teardrop shape.",
                    "Control the downward phase."
                ],
                equipment: "Leg Extension Machine",
                unilateral: false,
                tag: "QUAD ISOLATION"
            },
            {
                name: "Seated Machine Calf Raise",
                category: "machine",
                muscleGroup: "Calves",
                sets: 4,
                type: "reps",
                repRange: "15-25",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Calves (Soleus)",
                image: null,
                tips: [
                    "Set the thigh pad just above your knees and place the balls of your feet on the platform.",
                    "Raise your heels to release the safety lever, then lower them slowly.",
                    "Press through the balls of your feet and pause at the top."
                ],
                equipment: "Seated Calf Raise Machine",
                unilateral: false,
                tag: "CALVES"
            }
        ]
    },
    {
        day: 5,
        target: "Chest + Back (Heavy)",
        dayName: "Friday",
        emoji: "🔥",
        color: "#E31E24",
        gradient: ["#E31E24", "#5856D6"],
        headerImage: require("../../assets/back_header_premium.png"),
        focus: "Heavy compound day. Different angles from Monday. Barbells and cables only — no machines.",
        exercises: [
            {
                name: "Incline Barbell Press",
                category: "free_weight",
                muscleGroup: "Chest",
                sets: 4,
                type: "reps",
                repRange: "6-10",
                activeTimeSec: 45,
                restTimeSec: 180,
                primaryTarget: "Upper Chest",
                image: null,
                tips: [
                    "Upper chest = most visible + weakest in beginners. 30° incline.",
                    "Same cues as flat bench.",
                    "Lower controlled to upper chest collarbone level."
                ],
                equipment: "Barbell",
                unilateral: false,
                tag: "UPPER CHEST"
            },
            {
                name: "Weighted Pull-ups",
                category: "bodyweight",
                muscleGroup: "Back",
                sets: 4,
                type: "reps",
                repRange: "6-10",
                activeTimeSec: 45,
                restTimeSec: 120,
                primaryTarget: "Lat Width",
                image: null,
                tips: [
                    "Add weight via belt or DB between feet when bodyweight is easy.",
                    "The barbell squat of upper body pulling.",
                    "Full hang stretch at bottom, chin over bar."
                ],
                equipment: "Pull-up Bar + Weight",
                unilateral: false,
                tag: "LAT WIDTH"
            },
            {
                name: "Chest Dip — Weighted",
                category: "bodyweight",
                muscleGroup: "Chest",
                sets: 4,
                type: "reps",
                repRange: "8-12",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Lower Chest",
                image: null,
                tips: [
                    "Lean forward to target chest, not upright.",
                    "Add weight when bodyweight is easy.",
                    "Lower to 90 degrees elbow bend."
                ],
                equipment: "Dip Bars + Weight",
                unilateral: false,
                tag: "LOWER CHEST"
            },
            {
                name: "T-Bar Row or Chest-Supported Row",
                category: "free_weight",
                muscleGroup: "Back",
                sets: 4,
                type: "reps",
                repRange: "8-10",
                activeTimeSec: 45,
                restTimeSec: 120,
                primaryTarget: "Back Thickness",
                image: null,
                tips: [
                    "Chest supported removes lower back. Pure back work.",
                    "Drive elbows back, squeeze hard at top.",
                    "Control the stretch forward."
                ],
                equipment: "T-Bar Row / Barbell",
                unilateral: false,
                tag: "BACK THICKNESS"
            },
            {
                name: "Seated High-to-Low Cable Fly",
                category: "machine",
                muscleGroup: "Chest",
                sets: 3,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Lower Chest Finisher",
                image: null,
                tips: [
                    "Center an incline bench between two high pulleys and sit facing away from the cables.",
                    "Keep your back against the pad and a slight bend in both elbows.",
                    "Sweep the handles down and together just above your lap. Open slowly."
                ],
                equipment: "Dual Cables + Incline Bench",
                unilateral: false,
                tag: "LOWER CHEST FINISHER"
            }
        ]
    },
    {
        day: 6,
        target: "Arms + Forearms + Abs",
        dayName: "Saturday",
        emoji: "💪",
        color: "#007AFF",
        gradient: ["#007AFF", "#003D7A"],
        headerImage: require("../../assets/abs_header_premium.jpg"),
        focus: "Arms and forearms completely fresh today. The only day in the week with full dedicated forearm volume.",
        exercises: [
            {
                name: "Cable Spider Curl",
                category: "machine",
                muscleGroup: "Biceps",
                sets: 4,
                type: "reps",
                repRange: "8-10",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Biceps",
                image: null,
                tips: [
                    "Face a low pulley with your chest supported on an incline bench.",
                    "Hold the cable bar palms up and let your upper arms hang down.",
                    "Curl toward your shoulders without moving your elbows, then lower slowly."
                ],
                equipment: "Low Cable + Curl Bar + Incline Bench",
                unilateral: false,
                tag: "BICEPS"
            },
            {
                name: "Incline Dumbbell Curl",
                category: "free_weight",
                muscleGroup: "Biceps",
                sets: 3,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Bicep Long Head (Peak)",
                image: null,
                tips: [
                    "Bench at 45–60°, arms hang straight.",
                    "Fully stretches long head — gives you the bicep peak.",
                    "Keep elbows pointing straight down."
                ],
                equipment: "Dumbbells + Incline Bench",
                unilateral: false,
                tag: "BICEP LONG HEAD"
            },
            {
                name: "Hammer Curl",
                category: "free_weight",
                muscleGroup: "Biceps",
                sets: 3,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Brachialis & Forearms",
                image: null,
                tips: [
                    "Neutral grip. Hits brachialis which pushes the bicep UP.",
                    "Also hits brachioradialis for forearm thickness.",
                    "Strict form with no shoulder sway."
                ],
                equipment: "Dumbbells",
                unilateral: false,
                tag: "BRACHIALIS + FOREARM"
            },
            {
                name: "Close Grip Bench Press",
                category: "free_weight",
                muscleGroup: "Triceps",
                sets: 4,
                type: "reps",
                repRange: "8-10",
                activeTimeSec: 45,
                restTimeSec: 90,
                primaryTarget: "Tricep Mass",
                image: null,
                tips: [
                    "Hands shoulder-width, elbows tucked.",
                    "Best mass builder for triceps bar none.",
                    "Lower bar to lower sternum."
                ],
                equipment: "Barbell",
                unilateral: false,
                tag: "TRICEP MASS"
            },
            {
                name: "Cable Pushdown — Straight Bar",
                category: "machine",
                muscleGroup: "Triceps",
                sets: 3,
                type: "reps",
                repRange: "12-15",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Triceps (Lateral Head)",
                image: null,
                tips: [
                    "Elbows pinned. Full extension at bottom.",
                    "Straight bar = more supination = more lateral head.",
                    "Lock out hard at bottom."
                ],
                equipment: "Cable Machine",
                unilateral: false,
                tag: "TRICEP LATERAL HEAD"
            },
            {
                name: "EZ Bar Reverse Curl",
                category: "free_weight",
                muscleGroup: "Forearms",
                sets: 4,
                type: "reps",
                repRange: "10-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Forearms (Brachioradialis)",
                image: null,
                tips: [
                    "FOREARM. Overhand grip, curl up.",
                    "The single best exercise for forearm thickness and visual size.",
                    "Do not swing — keep elbows tight."
                ],
                equipment: "EZ Bar",
                unilateral: false,
                tag: "FOREARM — BRACHIORADIALIS"
            },
            {
                name: "Barbell Wrist Curl",
                category: "free_weight",
                muscleGroup: "Forearms",
                sets: 3,
                type: "reps",
                repRange: "15-20",
                activeTimeSec: 45,
                restTimeSec: 45,
                primaryTarget: "Forearms (Flexors)",
                image: null,
                tips: [
                    "FOREARM. Sit on bench, forearms on thighs, let bar roll to fingertips, curl up.",
                    "Inner forearm bulk.",
                    "Use full range of motion."
                ],
                equipment: "Barbell / Dumbbell",
                unilateral: false,
                tag: "FOREARM — FLEXORS"
            },
            {
                name: "Reverse Wrist Curl",
                category: "free_weight",
                muscleGroup: "Forearms",
                sets: 3,
                type: "reps",
                repRange: "15-20",
                activeTimeSec: 45,
                restTimeSec: 45,
                primaryTarget: "Forearms (Extensors)",
                image: null,
                tips: [
                    "FOREARM. Same position, overhand grip, extend wrist up.",
                    "Outer forearm definition.",
                    "Go much lighter than wrist curl."
                ],
                equipment: "Barbell / Dumbbell",
                unilateral: false,
                tag: "FOREARM — EXTENSORS"
            },
            {
                name: "Farmer's Walk",
                category: "timed",
                muscleGroup: "Forearms",
                sets: 3,
                type: "timer",
                repRange: "30 sec",
                activeTimeSec: 30,
                restTimeSec: 60,
                primaryTarget: "Forearms (Overall Thickness)",
                image: null,
                tips: [
                    "FOREARM. Heaviest DBs you can hold for 30 sec, walk laps.",
                    "The best overall forearm size + grip builder in existence.",
                    "Grip should fail around 25–30 sec. That's the right weight."
                ],
                equipment: "Heavy Dumbbells",
                unilateral: false,
                tag: "FOREARM — OVERALL THICKNESS"
            },
            {
                name: "Ab Wheel Rollout",
                category: "bodyweight",
                muscleGroup: "Core",
                sets: 3,
                type: "reps",
                repRange: "8-12",
                activeTimeSec: 45,
                restTimeSec: 60,
                primaryTarget: "Full Core",
                image: null,
                tips: [
                    "Hardest core exercise in the gym.",
                    "Roll out until back flat, pull back using abs only.",
                    "Do not pull from the hips."
                ],
                equipment: "Ab Wheel",
                unilateral: false,
                tag: "FULL CORE"
            }
        ]
    }
];

export const REST_DAY = {
    day: 7,
    target: "Rest",
    dayName: "Sunday",
    emoji: "😴",
    color: "#636366",
    gradient: ["#2C2C2E", "#1C1C1E"]
};

export const PLAN_TIPS = [
    "Beat at least one number from last week (Progressive Overload)",
    "Log every set: Exercise · Weight · Reps. Notes are rules.",
    "Mandatory warm-up: 5m cardio + 2 warm-up sets for compounds",
    "Rest times: Compounds 2–3 min. Isolation 60–90 sec.",
    "Feel the target muscle working. Focus mind-muscle connection.",
    "Never skip legs. Squats raise anabolic hormones system-wide."
];

// ────────────────────────────────────────────────────────────────
// PDF INTEL — THE FULL MANUAL DETAILS FOR THE PREMIUM HANDBOOK
// ────────────────────────────────────────────────────────────────

export const PLAN_SCIENCE = [
    {
        principle: "Chest+Back hit 2x/week",
        meaning: "Protein synthesis peaks at 48h — hitting each muscle twice weekly maximises growth."
    },
    {
        principle: "Arms + Forearms on Sat",
        meaning: "Both muscles fresh, not pre-fatigued. Dedicated forearm training added."
    },
    {
        principle: "Legs get their own day",
        meaning: "Legs = 40% total muscle mass. Squats raise testosterone system-wide."
    },
    {
        principle: "Fri is heavy compound day",
        meaning: "Different angles from Mon — stops adaptation from plateauing."
    },
    {
        principle: "Forearms trained 3x/week",
        meaning: "Indirectly on back day + directly on arms day + dedicated finishers. Maximum stimulus."
    }
];

export const PLAN_RULES = [
    {
        rule: "PROGRESSIVE OVERLOAD",
        desc: "Every session beat at least ONE number from last week. One more rep, 2.5kg more. This is the entire game."
    },
    {
        rule: "LOG EVERYTHING",
        desc: "Notes app after every set — Exercise · Weight · Reps. No log = no progress."
    },
    {
        rule: "WARM-UP IS MANDATORY",
        desc: "5 min cardio + 2 warm-up sets of every compound. Joints first, ego second."
    },
    {
        rule: "REST TIMES ARE RULES",
        desc: "Compounds: 2–3 min. Isolation: 60–90 sec. Cutting rest = cutting gains."
    },
    {
        rule: "NEVER SKIP LEGS",
        desc: "Every guy skips legs. Don't be that guy. Squats raise testosterone system-wide."
    },
    {
        rule: "FOREARM FINISHERS ARE NON-OPTIONAL",
        desc: "Added at the end of Tue and Sat. Do not skip them — forearms need frequency."
    }
];

export const PROGRESSION_SYSTEM = [
    {
        week: "W 1–2",
        setsReps: "5 × 10",
        isoReps: "12–15 reps",
        focus: "Technique first. Film every compound. Zero ego. Establish your baselines."
    },
    {
        week: "W 3–4",
        setsReps: "5 × 8",
        isoReps: "12–15 reps",
        focus: "Add weight. First real progressive overload weeks."
    },
    {
        week: "W 5–6",
        setsReps: "5 × 6",
        isoReps: "10–12 reps",
        focus: "Go heavier. Strength phase begins. Numbers jump noticeably."
    },
    {
        week: "W 7–8",
        setsReps: "5 × 5",
        isoReps: "10–12 reps",
        focus: "Peak strength phase. Max heavy lifting. Best gains of the 12 weeks."
    },
    {
        week: "W 9–10",
        setsReps: "4 × 8",
        isoReps: "12–15 reps",
        focus: "Hypertrophy focus. Increase sets/volume slightly with moderate weight."
    },
    {
        week: "W 11–12",
        setsReps: "4 × 10",
        isoReps: "12–15 reps",
        focus: "Test your 1-rep max on all compound lifts."
    }
];

export const RESULTS_TIMELINE = [
    {
        time: "Month 1",
        result: "Strength jumps fast — nervous system learning. Mirror looks the same. Normal."
    },
    {
        time: "Month 2",
        result: "People notice. Chest and shoulders show first. Forearms start looking more defined."
    },
    {
        time: "Month 3",
        result: "Arms measurably bigger. Back 3D. Forearms noticeably thicker from the brachioradialis."
    },
    {
        time: "Month 6",
        result: "Unrecognisable from starting photos. 5–6 kg actual muscle. Forearms no longer a concern."
    },
    {
        time: "Month 12",
        result: "8–12 kg of muscle. At your body fat, every kg is visible. Forearms match the rest."
    }
];

export const FOREARM_PROTOCOL_INFO = {
    title: "FOREARM GUIDE — THE FULL BREAKDOWN",
    truth: "Forearms are the most genetically determined muscle group. Muscle belly length and insertions are largely fixed. BUT the brachioradialis — the thick muscle on top of your forearm — DOES grow significantly with training. Wrist flexors and extensors add measurable thickness too. Expect real results in 4–6 months of consistent direct work. Not 4 weeks.",
    targets: [
        {
            muscle: "Brachioradialis",
            where: "Top of forearm — most visible",
            exercise: "Reverse Curl, Hammer Curl",
            function: "Forearm flexion with neutral grip"
        },
        {
            muscle: "Wrist Flexors",
            where: "Inner forearm (palm side)",
            exercise: "Wrist Curl",
            function: "Curl the wrist downward"
        },
        {
            muscle: "Wrist Extensors",
            where: "Outer forearm (back of hand)",
            exercise: "Reverse Wrist Curl, Cable Reverse Wrist Curl",
            function: "Extend the wrist upward"
        }
    ],
    bonusHack: "On your last set of every pulling exercise (rows, pulldowns, pull-ups) — hold the contraction for 2 extra seconds before releasing. This massively increases forearm time-under-tension with zero extra time added to your session. Grip strength = forearm size stimulus."
};

export const PLAN_SECRET = {
    title: "THE ONLY SECRET",
    content: "Show up. Log the numbers. Beat them next week. Eat enough. Sleep 8 hours. That's it. Everyone who looks jacked just did exactly that for long enough. You have the frame, the body fat, and now the plan. The rest is just execution."
};

// Tactical Starting Weights based directly on Vivaswan's Elite Gym Plan PDF
export const SUGGESTED_WEIGHTS = {
    "barbell bench press": "30–50 kg",
    "barbell back squat": "40–60 kg",
    "barbell overhead press (ohp)": "20–35 kg",
    "barbell bent-over row": "30–50 kg",
    "romanian deadlift": "40–60 kg",
    "incline dumbbell press": "10–16 kg ea",
    "dumbbell lateral raise": "4–8 kg ea",
    "ez bar bicep curl": "15–25 kg",
    "ez bar reverse curl": "10–20 kg",
    "cable tricep pushdown — rope": "15–25 kg",
    "lat pulldown — wide grip": "35–50 kg",
    "seated cable row — close grip": "30–45 kg",
    "barbell wrist curl": "10–15 kg",
    "wrist curl": "10–15 kg",
    "reverse wrist curl": "5–10 kg",
    "farmer's walk": "16–24 kg ea",
    "dead hang": "Bodyweight (30–45 sec)",
    "cable crossover — high to low": "10–20 kg",
    "cable fly — low to high": "10–20 kg",
    "overhead cable tricep extension": "10–20 kg",
    "single arm dumbbell row": "12–20 kg ea",
    "face pulls — cable": "10–20 kg",
    "cable lateral raise": "4–8 kg ea",
    "rear delt fly — pec deck reverse": "10–20 kg",
    "rear delt fly — machine or cable": "10–20 kg",
    "hanging leg raise": "Bodyweight",
    "decline crunches": "Bodyweight",
    "cable crunch": "15–25 kg",
    "leg press": "40–80 kg",
    "leg curl — lying machine": "15–30 kg",
    "leg extension": "15–30 kg",
    "standing calf raise": "20–40 kg",
    "incline barbell press": "25–45 kg",
    "weighted pull-ups": "Bodyweight (+2.5–10 kg)",
    "chest dip — weighted": "Bodyweight (+2.5–10 kg)",
    "t-bar row or chest-supported row": "20–35 kg",
    "cable fly — high to low": "10–20 kg",
    "barbell curl": "15–25 kg",
    "incline dumbbell curl": "8–12 kg ea",
    "hammer curl": "10–14 kg ea",
    "close grip bench press": "25–45 kg",
    "cable pushdown — straight bar": "15–25 kg",
    "cable pushdown — bar": "15–25 kg",
    "ab wheel rollout": "Bodyweight"
};

export const getSuggestedWeight = (exerciseName) => {
    if (!exerciseName) return "";
    return SUGGESTED_WEIGHTS[exerciseName.toLowerCase().trim()] || "";
};

// ────────────────────────────────────────────────────────────────
// TAXONOMY HELPERS & STANDARDIZED MUSCLE GROUPS
// ────────────────────────────────────────────────────────────────

export const STANDARDIZED_MUSCLE_GROUPS = [
    "Chest",
    "Back",
    "Shoulders",
    "Biceps",
    "Triceps",
    "Forearms",
    "Quads",
    "Hamstrings",
    "Glutes",
    "Calves",
    "Core",
];

/**
 * Normalizes any muscle target string (including legacy ones) to the standard 11 groups
 */
export const normalizeMuscleGroup = (muscleStr) => {
    if (!muscleStr || typeof muscleStr !== "string") return "Core";
    const s = muscleStr.toLowerCase().trim();

    if (s.includes("chest") || s.includes("pec")) return "Chest";
    if (s.includes("lat") || s.includes("back") || s.includes("rhomboid") || s.includes("trap")) return "Back";
    if (s.includes("shoulder") || s.includes("delt") || s.includes("ohp")) return "Shoulders";
    if (s.includes("tricep")) return "Triceps";
    if (s.includes("bicep") || s.includes("brachialis")) return "Biceps";
    if (s.includes("forearm") || s.includes("wrist") || s.includes("grip") || s.includes("brachioradialis")) return "Forearms";
    if (s.includes("quad") || s.includes("squat") || s.includes("leg press") || s.includes("leg extension")) return "Quads";
    if (s.includes("hamstring") || s.includes("rdl") || s.includes("deadlift") || s.includes("leg curl")) return "Hamstrings";
    if (s.includes("glute") || s.includes("hip thrust")) return "Glutes";
    if (s.includes("calf") || s.includes("calves")) return "Calves";
    if (s.includes("abs") || s.includes("core") || s.includes("crunch") || s.includes("leg raise") || s.includes("rollout") || s.includes("plank")) return "Core";

    return "Core";
};

// Original movements remain available for custom routines and past workout stats.
// Each entry lists only the fields that differed from the current prescription.
const PREVIOUS_EXERCISES = {
    "Chest-Supported Machine Row": {
        name: "Barbell Bent-Over Row",
        category: "free_weight",
        primaryTarget: "Mid & Lower Back",
        tips: [
            "Hinge to 45°, chest up, row to lower ribs.",
            "Hits mid traps, rhomboids, lats simultaneously.",
            "Every pulling rep trains your forearms indirectly — grip hard."
        ],
        equipment: "Barbell",
    },
    "Bench Supported Single Arm Cable Lat Pulldown": {
        name: "Single Arm Dumbbell Row",
        category: "free_weight",
        tips: [
            "Drive elbow to ceiling. Full stretch at bottom.",
            "Unilateral — can't compensate with stronger side.",
            "Keep torso stable without rotating."
        ],
        equipment: "Dumbbell",
    },
    "Cable Reverse Wrist Curl": {
        name: "EZ Bar Reverse Curl",
        category: "free_weight",
        primaryTarget: "Brachioradialis & Forearms",
        tips: [
            "FOREARM FINISHER. Overhand grip on EZ bar, curl up.",
            "The #1 exercise for forearm thickness.",
            "Will feel hard vs regular curl — that's normal. It IS harder."
        ],
        equipment: "EZ Bar",
        tag: "FOREARM — BRACHIORADIALIS",
    },
    "Decline Crunches": {
        name: "Cable Crunch",
        category: "machine",
        tips: [
            "Rope attachment, kneel, crunch elbows to knees.",
            "Abs need resistance to grow — bodyweight crunches alone won't do it.",
            "Exhale fully and hollow out core on contraction."
        ],
        equipment: "Cable Machine",
    },
    "Seated Machine Calf Raise": {
        name: "Standing Calf Raise",
        primaryTarget: "Calves",
        tips: [
            "Full range — stretch all the way down, full tiptoe at top.",
            "Calves need high volume + full range to grow.",
            "Hold peak contraction for 1 full second."
        ],
        equipment: "Calf Raise Machine",
    },
    "Seated High-to-Low Cable Fly": {
        name: "Cable Fly — High to Low",
        tips: [
            "Cables at top, pull down and across.",
            "Ends chest day without further loading the joints.",
            "Squeeze lower pecs at bottom cross."
        ],
        equipment: "Cable Machine",
    },
    "Cable Spider Curl": {
        name: "Barbell Curl",
        category: "free_weight",
        primaryTarget: "Bicep Mass",
        tips: [
            "Best mass builder for biceps. Elbows slightly forward at top.",
            "Control the negative 2–3 sec.",
            "No swinging torso."
        ],
        equipment: "Barbell",
        tag: "BICEP MASS",
    },
};

// Key replacements by day so a repeated exercise can stay in the other session.
const replacementsByDay = new Map();
const scheduledNames = new Set();
for (const day of WORKOUT_PLAN) {
    const replacements = new Map();
    for (const exercise of day.exercises) {
        scheduledNames.add(exercise.name);
        const previous = PREVIOUS_EXERCISES[exercise.name];
        if (previous) replacements.set(previous.name, exercise);
    }
    replacementsByDay.set(day.day, replacements);
}

export const getLibraryExercises = (day) => {
    const extras = [];
    for (const [name, exercise] of replacementsByDay.get(day.day) || []) {
        if (!scheduledNames.has(name)) extras.push({ ...exercise, ...PREVIOUS_EXERCISES[exercise.name] });
    }
    return [...day.exercises, ...extras];
};

// Active plans store full snapshots. Update the movements while retaining any
// adjusted set counts and deload cues. History and custom routines stay intact.
export const updateProgramExercises = (program) => {
    if (program.basePlanId !== "vivaswan_elite_6day_v1") return program;

    const days = program.days.map(day => {
        const replacements = replacementsByDay.get(day.day);
        if (!replacements?.size || !Array.isArray(day.exercises)) return day;
        const exercises = day.exercises.map(ex => {
            const current = replacements.get(ex.name);
            if (!current) return ex;
            const previous = PREVIOUS_EXERCISES[current.name];
            const extraTips = (ex.tips || []).filter(tip => !previous.tips.includes(tip));
            return { ...current, sets: ex.sets ?? current.sets, tips: [...extraTips, ...current.tips] };
        });
        const focus = WORKOUT_PLAN.find(d => d.day === day.day).focus;
        return { ...day, focus, exercises };
    });

    const changes = (program.changes || []).map(change => {
        const current = replacementsByDay.get(change.day)?.get(change.exerciseName);
        return current ? { ...change, exerciseName: current.name } : change;
    });
    return { ...program, days, changes };
};

export const EXERCISE_CATALOG = (() => {
    const map = new Map();
    WORKOUT_PLAN.forEach((day) => {
        if (Array.isArray(day.exercises)) {
            getLibraryExercises(day).forEach((ex) => {
                const key = ex.name.toLowerCase().trim();
                map.set(key, {
                    name: ex.name,
                    category: ex.category || "free_weight",
                    muscleGroup: ex.muscleGroup || normalizeMuscleGroup(ex.primaryTarget),
                    primaryTarget: ex.primaryTarget,
                    equipment: ex.equipment,
                    unilateral: !!ex.unilateral,
                    type: ex.type,
                    repRange: ex.repRange,
                    activeTimeSec: ex.activeTimeSec,
                    restTimeSec: ex.restTimeSec,
                    tips: ex.tips || [],
                    tag: ex.tag || "",
                });
            });
        }
    });
    return map;
})();

/**
 * Gets the full metadata for an exercise by name
 */
export const getExerciseMetadata = (exerciseName) => {
    if (!exerciseName || typeof exerciseName !== "string") return null;
    const key = exerciseName.toLowerCase().trim();
    if (EXERCISE_CATALOG.has(key)) {
        return EXERCISE_CATALOG.get(key);
    }
    // Safe heuristic fallback for user-created custom exercises
    return {
        name: exerciseName,
        category: isBodyweightMovement(exerciseName) ? "bodyweight" : "free_weight",
        muscleGroup: normalizeMuscleGroup(exerciseName),
        primaryTarget: "Custom",
        equipment: "Custom",
        unilateral: false,
        type: "reps",
        repRange: "8-12",
        activeTimeSec: 45,
        restTimeSec: 90,
        tips: [],
        tag: "CUSTOM",
    };
};

/**
 * Returns the exercise-level category: 'free_weight' | 'machine' | 'bodyweight' | 'timed'
 */
export const getExerciseLoadCategory = (exerciseName) => {
    const meta = getExerciseMetadata(exerciseName);
    return meta ? meta.category : "free_weight";
};

/**
 * Returns the standardized muscle group (1 of 11) for any exercise name
 */
export const getExerciseMuscleGroup = (exerciseName) => {
    const meta = getExerciseMetadata(exerciseName);
    return meta ? meta.muscleGroup : "Core";
};

/**
 * Returns true if the exercise is inherently a bodyweight movement
 */
export const isBodyweightMovement = (exerciseName) => {
    if (!exerciseName || typeof exerciseName !== "string") return false;
    const key = exerciseName.toLowerCase().trim();
    const meta = EXERCISE_CATALOG.get(key);
    if (meta && meta.category === "bodyweight") return true;

    // String heuristics for custom exercise names
    const s = key;
    return (
        s.includes("pull-up") ||
        s.includes("pullup") ||
        s.includes("chin-up") ||
        s.includes("chinup") ||
        s.includes("dip") ||
        s.includes("push-up") ||
        s.includes("pushup") ||
        s.includes("leg raise") ||
        s.includes("ab wheel") ||
        s.includes("bodyweight")
    );
};

/**
 * Returns a list of all unique exercise names defined in the workout plan
 */
export const getAllPlanExercises = () => [...scheduledNames];
