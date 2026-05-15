export const SEED_EXERCISES = [
  // Chest — flat/general
  { id: 'fly_cable', name: 'Cable Fly', primary_muscle: 'Chest', secondary_muscle: null, movement_pattern: 'Fly', equipment_type: 'Cable', force_vector: 'horizontal', bilateral: true },
  { id: 'fly_dumbbell', name: 'Dumbbell Fly', primary_muscle: 'Chest', secondary_muscle: null, movement_pattern: 'Fly', equipment_type: 'Dumbbell', force_vector: 'horizontal', bilateral: true },
  { id: 'pushup', name: 'Push-Up', primary_muscle: 'Chest', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: true },
  // Upper Chest
  { id: 'bench_incline_barbell', name: 'Incline Barbell Press', primary_muscle: 'Upper Chest', secondary_muscle: 'Shoulders', movement_pattern: 'Push', equipment_type: 'Barbell', force_vector: 'diagonal', bilateral: true },
  { id: 'bench_incline_dumbbell', name: 'Incline Dumbbell Press', primary_muscle: 'Upper Chest', secondary_muscle: 'Shoulders', movement_pattern: 'Push', equipment_type: 'Dumbbell', force_vector: 'diagonal', bilateral: true },
  { id: 'cable_fly_high', name: 'High Cable Fly', primary_muscle: 'Upper Chest', secondary_muscle: null, movement_pattern: 'Fly', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: true },
  // Mid Chest
  { id: 'bench_barbell', name: 'Barbell Bench Press', primary_muscle: 'Mid Chest', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Barbell', force_vector: 'horizontal', bilateral: true },
  { id: 'bench_dumbbell', name: 'Dumbbell Bench Press', primary_muscle: 'Mid Chest', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Dumbbell', force_vector: 'horizontal', bilateral: true },
  { id: 'chest_press_machine', name: 'Chest Press Machine', primary_muscle: 'Mid Chest', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Machine', force_vector: 'horizontal', bilateral: true },
  { id: 'pec_deck', name: 'Pec Deck', primary_muscle: 'Mid Chest', secondary_muscle: null, movement_pattern: 'Fly', equipment_type: 'Machine', force_vector: 'horizontal', bilateral: true },
  { id: 'smith_bench', name: 'Smith Machine Bench Press', primary_muscle: 'Mid Chest', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Smith Machine', force_vector: 'horizontal', bilateral: true },
  // Lower Chest
  { id: 'bench_decline_barbell', name: 'Decline Barbell Press', primary_muscle: 'Lower Chest', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Barbell', force_vector: 'diagonal', bilateral: true },
  { id: 'cable_fly_low', name: 'Low Cable Fly', primary_muscle: 'Lower Chest', secondary_muscle: null, movement_pattern: 'Fly', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: true },
  { id: 'dip_chest', name: 'Chest Dip', primary_muscle: 'Lower Chest', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Bodyweight', force_vector: 'diagonal', bilateral: true },

  // Back — general
  { id: 'good_morning', name: 'Good Morning', primary_muscle: 'Back', secondary_muscle: 'Hamstrings', movement_pattern: 'Hinge', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  // Lats
  { id: 'pulldown_lat', name: 'Lat Pulldown', primary_muscle: 'Lats', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Cable', force_vector: 'vertical', bilateral: true },
  { id: 'pullup', name: 'Pull-Up', primary_muscle: 'Lats', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'chinup', name: 'Chin-Up', primary_muscle: 'Lats', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'row_dumbbell', name: 'Dumbbell Row', primary_muscle: 'Lats', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Dumbbell', force_vector: 'horizontal', bilateral: false },
  { id: 'pullover_machine', name: 'Machine Pullover', primary_muscle: 'Lats', secondary_muscle: null, movement_pattern: 'Pull', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  { id: 'straight_arm_pulldown', name: 'Straight Arm Pulldown', primary_muscle: 'Lats', secondary_muscle: null, movement_pattern: 'Pull', equipment_type: 'Cable', force_vector: 'vertical', bilateral: true },
  // Upper Back
  { id: 'row_barbell', name: 'Barbell Row', primary_muscle: 'Upper Back', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Barbell', force_vector: 'horizontal', bilateral: true },
  { id: 'row_cable', name: 'Cable Row', primary_muscle: 'Upper Back', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Cable', force_vector: 'horizontal', bilateral: true },
  { id: 'row_seated_cable', name: 'Seated Cable Row', primary_muscle: 'Upper Back', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Cable', force_vector: 'horizontal', bilateral: true },
  { id: 'row_machine', name: 'Machine Row', primary_muscle: 'Upper Back', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Machine', force_vector: 'horizontal', bilateral: true },
  { id: 'smith_row', name: 'Smith Machine Row', primary_muscle: 'Upper Back', secondary_muscle: 'Biceps', movement_pattern: 'Pull', equipment_type: 'Smith Machine', force_vector: 'horizontal', bilateral: true },
  { id: 'facepull', name: 'Face Pull', primary_muscle: 'Rear Delts', secondary_muscle: 'Traps', movement_pattern: 'Pull', equipment_type: 'Cable', force_vector: 'horizontal', bilateral: true },
  // Lower Back
  { id: 'deadlift', name: 'Deadlift', primary_muscle: 'Lower Back', secondary_muscle: 'Hamstrings', movement_pattern: 'Hinge', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'hyperextension', name: 'Back Extension', primary_muscle: 'Lower Back', secondary_muscle: 'Glutes', movement_pattern: 'Hinge', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'deadlift_sumo', name: 'Sumo Deadlift', primary_muscle: 'Lower Back', secondary_muscle: 'Glutes', movement_pattern: 'Hinge', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },

  // Shoulders — compound/general
  { id: 'press_ohp', name: 'Overhead Press', primary_muscle: 'Shoulders', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'press_dumbbell_shoulder', name: 'Dumbbell Shoulder Press', primary_muscle: 'Shoulders', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },
  { id: 'shoulder_press_machine', name: 'Shoulder Press Machine', primary_muscle: 'Shoulders', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Machine', force_vector: 'vertical', bilateral: true },
  { id: 'smith_ohp', name: 'Smith Machine OHP', primary_muscle: 'Shoulders', secondary_muscle: 'Triceps', movement_pattern: 'Push', equipment_type: 'Smith Machine', force_vector: 'vertical', bilateral: true },
  // Front Delts
  { id: 'raise_front', name: 'Front Raise', primary_muscle: 'Front Delts', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Dumbbell', force_vector: 'diagonal', bilateral: true },
  { id: 'raise_front_cable', name: 'Cable Front Raise', primary_muscle: 'Front Delts', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: false },
  // Side Delts
  { id: 'raise_lateral', name: 'Lateral Raise', primary_muscle: 'Side Delts', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Dumbbell', force_vector: 'diagonal', bilateral: true },
  { id: 'raise_lateral_cable', name: 'Cable Lateral Raise', primary_muscle: 'Side Delts', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: false },
  { id: 'raise_lateral_machine', name: 'Lateral Raise Machine', primary_muscle: 'Side Delts', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  // Rear Delts
  { id: 'fly_reverse', name: 'Reverse Fly', primary_muscle: 'Rear Delts', secondary_muscle: 'Traps', movement_pattern: 'Pull', equipment_type: 'Dumbbell', force_vector: 'horizontal', bilateral: true },
  { id: 'reverse_fly_machine', name: 'Reverse Fly Machine', primary_muscle: 'Rear Delts', secondary_muscle: 'Traps', movement_pattern: 'Pull', equipment_type: 'Machine', force_vector: 'horizontal', bilateral: true },

  // Triceps
  { id: 'pushdown_tricep', name: 'Tricep Pushdown', primary_muscle: 'Triceps', secondary_muscle: null, movement_pattern: 'Push', equipment_type: 'Cable', force_vector: 'vertical', bilateral: true },
  { id: 'extension_overhead_tricep', name: 'Overhead Tricep Extension', primary_muscle: 'Triceps', secondary_muscle: null, movement_pattern: 'Push', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },
  { id: 'skullcrusher', name: 'Skull Crusher', primary_muscle: 'Triceps', secondary_muscle: null, movement_pattern: 'Push', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'dip', name: 'Tricep Dip', primary_muscle: 'Triceps', secondary_muscle: 'Chest', movement_pattern: 'Push', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'kickback_tricep', name: 'Tricep Kickback', primary_muscle: 'Triceps', secondary_muscle: null, movement_pattern: 'Push', equipment_type: 'Dumbbell', force_vector: 'horizontal', bilateral: false },

  // Biceps
  { id: 'curl_barbell', name: 'Barbell Curl', primary_muscle: 'Biceps', secondary_muscle: null, movement_pattern: 'Pull', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'curl_dumbbell', name: 'Dumbbell Curl', primary_muscle: 'Biceps', secondary_muscle: null, movement_pattern: 'Pull', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },
  { id: 'curl_hammer', name: 'Hammer Curl', primary_muscle: 'Biceps', secondary_muscle: 'Forearms', movement_pattern: 'Pull', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },
  { id: 'curl_cable', name: 'Cable Curl', primary_muscle: 'Biceps', secondary_muscle: null, movement_pattern: 'Pull', equipment_type: 'Cable', force_vector: 'vertical', bilateral: true },
  { id: 'curl_preacher', name: 'Preacher Curl', primary_muscle: 'Biceps', secondary_muscle: null, movement_pattern: 'Pull', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  { id: 'curl_incline', name: 'Incline Dumbbell Curl', primary_muscle: 'Biceps', secondary_muscle: null, movement_pattern: 'Pull', equipment_type: 'Dumbbell', force_vector: 'diagonal', bilateral: true },

  // Quads
  { id: 'squat_barbell', name: 'Barbell Squat', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'squat_front', name: 'Front Squat', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'leg_press', name: 'Leg Press', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  { id: 'extension_leg', name: 'Leg Extension', primary_muscle: 'Quads', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  { id: 'lunge_barbell', name: 'Barbell Lunge', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: false },
  { id: 'lunge_dumbbell', name: 'Dumbbell Lunge', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: false },
  { id: 'hack_squat', name: 'Hack Squat', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  { id: 'squat_goblet', name: 'Goblet Squat', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },
  { id: 'smith_squat', name: 'Smith Machine Squat', primary_muscle: 'Quads', secondary_muscle: 'Glutes', movement_pattern: 'Squat', equipment_type: 'Smith Machine', force_vector: 'vertical', bilateral: true },

  // Hamstrings
  { id: 'rdl', name: 'Romanian Deadlift', primary_muscle: 'Hamstrings', secondary_muscle: 'Glutes', movement_pattern: 'Hinge', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'rdl_dumbbell', name: 'Dumbbell RDL', primary_muscle: 'Hamstrings', secondary_muscle: 'Glutes', movement_pattern: 'Hinge', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },
  { id: 'curl_lying', name: 'Lying Leg Curl', primary_muscle: 'Hamstrings', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  { id: 'curl_seated', name: 'Seated Leg Curl', primary_muscle: 'Hamstrings', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'horizontal', bilateral: true },
  { id: 'nordic_curl', name: 'Nordic Curl', primary_muscle: 'Hamstrings', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: true },

  // Glutes
  { id: 'hip_thrust', name: 'Hip Thrust', primary_muscle: 'Glutes', secondary_muscle: 'Hamstrings', movement_pattern: 'Hinge', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'glute_bridge', name: 'Glute Bridge', primary_muscle: 'Glutes', secondary_muscle: 'Hamstrings', movement_pattern: 'Hinge', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'kickback_glute', name: 'Cable Glute Kickback', primary_muscle: 'Glutes', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: false },
  { id: 'smith_hip_thrust', name: 'Smith Machine Hip Thrust', primary_muscle: 'Glutes', secondary_muscle: 'Hamstrings', movement_pattern: 'Hinge', equipment_type: 'Smith Machine', force_vector: 'vertical', bilateral: true },

  // Calves
  { id: 'raise_calf_standing', name: 'Standing Calf Raise', primary_muscle: 'Calves', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'vertical', bilateral: true },
  { id: 'raise_calf_seated', name: 'Seated Calf Raise', primary_muscle: 'Calves', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'vertical', bilateral: true },
  { id: 'raise_calf_leg_press', name: 'Leg Press Calf Raise', primary_muscle: 'Calves', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },

  // Adductors
  { id: 'adductor_machine', name: 'Adductor Machine', primary_muscle: 'Adductors', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'horizontal', bilateral: true },
  { id: 'copenhagen_plank', name: 'Copenhagen Plank', primary_muscle: 'Adductors', secondary_muscle: 'Core', movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: false },
  { id: 'cable_adduction', name: 'Cable Hip Adduction', primary_muscle: 'Adductors', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'horizontal', bilateral: false },

  // Abductors
  { id: 'abduction_machine', name: 'Hip Abduction Machine', primary_muscle: 'Abductors', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'horizontal', bilateral: true },
  { id: 'cable_abduction', name: 'Cable Hip Abduction', primary_muscle: 'Abductors', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'horizontal', bilateral: false },
  { id: 'clamshell', name: 'Clamshell', primary_muscle: 'Abductors', secondary_muscle: 'Glutes', movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: false },

  // Hip Flexors
  { id: 'hip_flexor_raise', name: 'Hip Flexor Raise', primary_muscle: 'Hip Flexors', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: false },
  { id: 'cable_hip_flexion', name: 'Cable Hip Flexion', primary_muscle: 'Hip Flexors', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: false },
  { id: 'psoas_march', name: 'Psoas March', primary_muscle: 'Hip Flexors', secondary_muscle: 'Core', movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: false },

  // Core — general
  { id: 'plank', name: 'Plank', primary_muscle: 'Core', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: true },
  { id: 'ab_rollout', name: 'Ab Rollout', primary_muscle: 'Core', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: true },
  // Abs
  { id: 'crunch', name: 'Crunch', primary_muscle: 'Abs', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'leg_raise', name: 'Leg Raise', primary_muscle: 'Abs', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'cable_crunch', name: 'Cable Crunch', primary_muscle: 'Abs', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: true },
  { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', primary_muscle: 'Abs', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'crunch_machine', name: 'Ab Crunch Machine', primary_muscle: 'Abs', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'diagonal', bilateral: true },
  // Obliques
  { id: 'russian_twist', name: 'Russian Twist', primary_muscle: 'Obliques', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: true },
  { id: 'cable_woodchop', name: 'Cable Woodchop', primary_muscle: 'Obliques', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Cable', force_vector: 'diagonal', bilateral: false },
  { id: 'side_plank', name: 'Side Plank', primary_muscle: 'Obliques', secondary_muscle: 'Core', movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'horizontal', bilateral: false },

  // Traps
  { id: 'shrug_barbell', name: 'Barbell Shrug', primary_muscle: 'Traps', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'shrug_dumbbell', name: 'Dumbbell Shrug', primary_muscle: 'Traps', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },

  // Forearms
  { id: 'curl_wrist', name: 'Wrist Curl', primary_muscle: 'Forearms', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'extension_wrist', name: 'Wrist Extension', primary_muscle: 'Forearms', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Barbell', force_vector: 'vertical', bilateral: true },
  { id: 'farmers_carry', name: "Farmer's Carry", primary_muscle: 'Forearms', secondary_muscle: 'Traps', movement_pattern: 'Isolation', equipment_type: 'Dumbbell', force_vector: 'vertical', bilateral: true },

  // Neck
  { id: 'neck_curl', name: 'Neck Curl', primary_muscle: 'Neck', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'diagonal', bilateral: true },
  { id: 'neck_extension', name: 'Neck Extension', primary_muscle: 'Neck', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'diagonal', bilateral: true },
  { id: 'neck_lateral_flex', name: 'Neck Lateral Flexion', primary_muscle: 'Neck', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'diagonal', bilateral: false },

  // Tibialis
  { id: 'tib_raise', name: 'Tib Raise', primary_muscle: 'Tibialis', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Bodyweight', force_vector: 'vertical', bilateral: true },
  { id: 'tib_bar_raise', name: 'Tib Bar Raise', primary_muscle: 'Tibialis', secondary_muscle: null, movement_pattern: 'Isolation', equipment_type: 'Machine', force_vector: 'vertical', bilateral: true },
]

export const MUSCLE_GROUPS = [
  'Chest', 'Upper Chest', 'Mid Chest', 'Lower Chest',
  'Back', 'Lats', 'Upper Back', 'Lower Back',
  'Shoulders', 'Front Delts', 'Side Delts', 'Rear Delts',
  'Triceps', 'Biceps', 'Forearms',
  'Quads', 'Hamstrings', 'Glutes', 'Calves',
  'Adductors', 'Abductors', 'Hip Flexors',
  'Core', 'Abs', 'Obliques',
  'Traps', 'Neck', 'Tibialis',
]

export const MUSCLE_CHILDREN = {
  Chest: ['Upper Chest', 'Mid Chest', 'Lower Chest'],
  Back: ['Lats', 'Upper Back', 'Lower Back'],
  Shoulders: ['Front Delts', 'Side Delts', 'Rear Delts'],
  Core: ['Abs', 'Obliques'],
}

export const MOVEMENT_PATTERNS = ['Push', 'Pull', 'Squat', 'Hinge', 'Fly', 'Isolation']
export const EQUIPMENT_TYPES = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Smith Machine']
export const FORCE_VECTORS = ['horizontal', 'vertical', 'diagonal']

export function getAllExercises(customExercises = []) {
  return [...SEED_EXERCISES, ...customExercises]
}

export function getExerciseById(id, customExercises = []) {
  return getAllExercises(customExercises).find(e => e.id === id) || null
}
