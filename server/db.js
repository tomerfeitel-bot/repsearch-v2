const { Database } = require('node-sqlite3-wasm')
const path = require('path')
const { EXERCISES_SEED } = require('./exercisesSeed')

const db = new Database(path.join(__dirname, 'repsearch.db'))

db.exec(`PRAGMA journal_mode=WAL;`)
db.exec(`PRAGMA foreign_keys=ON;`)

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    onboarded INTEGER DEFAULT 0,
    is_private INTEGER DEFAULT 0,
    bio TEXT DEFAULT '',
    experience_level TEXT,
    goal TEXT,
    split_type TEXT,
    split_days_json TEXT,
    training_age_years REAL,
    gym_type TEXT,
    gender TEXT,
    age_range TEXT,
    date_of_birth TEXT,
    country_region TEXT,
    enhancement_status TEXT,
    height_cm REAL,
    bodyweight_kg REAL,
    arm_cm REAL,
    chest_cm REAL,
    waist_cm REAL,
    thigh_cm REAL,
    calf_cm REAL,
    body_metrics_measured_at TEXT,
    sleep_hours REAL,
    stress_level TEXT,
    nutrition_phase TEXT,
    protein_consistency TEXT,
    creatine_use TEXT,
    injury_limitations TEXT,
    preferred_units TEXT DEFAULT 'kg',
    research_opt_in INTEGER DEFAULT 0,
    sport_primary TEXT,
    sport_volume_per_week TEXT,
    race_distance TEXT
  );

  CREATE TABLE IF NOT EXISTS workouts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    date TEXT NOT NULL,
    duration_min INTEGER,
    start_time TEXT,
    notes TEXT DEFAULT '',
    visibility TEXT DEFAULT 'private',
    program_id TEXT,
    template_id TEXT,
    workout_split_type TEXT,
    workout_day TEXT,
    session_effort TEXT,
    feel_rating INTEGER,
    adherence TEXT,
    substitutions_note TEXT,
    soreness_note TEXT
  );

  CREATE TABLE IF NOT EXISTS sets (
    id TEXT PRIMARY KEY,
    workout_id TEXT NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL,
    set_number INTEGER,
    weight_kg REAL,
    reps INTEGER,
    rir INTEGER,
    failure INTEGER DEFAULT 0,
    rom_category TEXT,
    tempo_tag TEXT,
    intensity_technique TEXT,
    machine_brand TEXT,
    machine_model TEXT,
    equipment_type TEXT,
    set_type TEXT DEFAULT 'working',
    session_position INTEGER,
    pain_flag INTEGER DEFAULT 0,
    variation_details TEXT,
    planned_exercise_id TEXT,
    template_set_id TEXT,
    substitution_for TEXT
  );

  CREATE TABLE IF NOT EXISTS exercises (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    primary_muscle TEXT NOT NULL,
    secondary_muscle TEXT,
    movement_pattern TEXT,
    equipment_type TEXT,
    force_vector TEXT,
    bilateral INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS custom_exercises (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    primary_muscle TEXT NOT NULL,
    secondary_muscle TEXT,
    movement_pattern TEXT,
    equipment_type TEXT,
    force_vector TEXT,
    bilateral INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS daily_log (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL,
    sleep_duration REAL,
    sleep_quality INTEGER,
    nutrition_quality INTEGER,
    calories INTEGER,
    hydration INTEGER,
    bodyweight_kg REAL,
    subjective_energy INTEGER,
    stress_level INTEGER,
    illness_flag INTEGER DEFAULT 0,
    notes TEXT,
    UNIQUE(user_id, date)
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL,
    activity_type TEXT,
    duration_min INTEGER,
    intensity INTEGER,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS body_metrics_history (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL,
    bodyweight_kg REAL,
    arm_cm REAL,
    chest_cm REAL,
    waist_cm REAL,
    thigh_cm REAL,
    calf_cm REAL
  );

  CREATE TABLE IF NOT EXISTS prs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL,
    weight_kg REAL,
    reps INTEGER,
    date TEXT,
    set_id TEXT
  );

  CREATE TABLE IF NOT EXISTS follows (
    follower_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (follower_id, following_id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    workout_id TEXT NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reactions (
    id TEXT PRIMARY KEY,
    workout_id TEXT NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reaction TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(workout_id, user_id, reaction)
  );

  CREATE TABLE IF NOT EXISTS active_workouts (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    state_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS workout_templates (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    visibility TEXT DEFAULT 'private',
    source_workout_id TEXT,
    workout_split_type TEXT,
    workout_day TEXT,
    created_at TEXT NOT NULL,
    usage_count INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS template_exercises (
    id TEXT PRIMARY KEY,
    template_id TEXT NOT NULL REFERENCES workout_templates(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL,
    sort_order INTEGER
  );

  CREATE TABLE IF NOT EXISTS template_sets (
    id TEXT PRIMARY KEY,
    template_exercise_id TEXT NOT NULL REFERENCES template_exercises(id) ON DELETE CASCADE,
    target_reps TEXT,
    target_weight_kg REAL,
    target_rir INTEGER,
    set_type TEXT DEFAULT 'working'
  );

  CREATE TABLE IF NOT EXISTS programs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    weeks INTEGER DEFAULT 1,
    visibility TEXT DEFAULT 'public',
    creator_verified INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS program_workouts (
    id TEXT PRIMARY KEY,
    program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    template_id TEXT NOT NULL,
    week_number INTEGER DEFAULT 1,
    day_number INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS program_enrollments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'active',
    started_at TEXT NOT NULL,
    completed_at TEXT,
    UNIQUE(program_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS user_program_phase (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    program_id TEXT NOT NULL,
    week_number INTEGER DEFAULT 1,
    started_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(user_id, program_id)
  );

  CREATE TABLE IF NOT EXISTS user_exercise_profile (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL,
    week TEXT NOT NULL,
    total_sessions INTEGER DEFAULT 0,
    weeks_of_data INTEGER DEFAULT 0,
    avg_weekly_frequency REAL,
    avg_session_position REAL,
    avg_reps REAL,
    avg_weight_kg REAL,
    estimated_1rm REAL,
    progression_rate REAL,
    rir_logging_rate REAL,
    typical_equipment TEXT,
    qualified INTEGER DEFAULT 0,
    updated_at TEXT NOT NULL,
    UNIQUE(user_id, exercise_id, week)
  );

  CREATE TABLE IF NOT EXISTS user_systemic_profile (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    week TEXT NOT NULL,
    avg_sleep_duration REAL,
    avg_sleep_quality REAL,
    sleep_variance REAL,
    avg_nutrition_quality REAL,
    avg_stress REAL,
    total_cardio_minutes INTEGER,
    total_cardio_load REAL,
    running_load REAL,
    cycling_load REAL,
    swimming_load REAL,
    other_cardio_load REAL,
    bodyweight_trend REAL,
    data_completeness_score REAL,
    training_consistency REAL,
    updated_at TEXT NOT NULL,
    UNIQUE(user_id, week)
  );

  CREATE TABLE IF NOT EXISTS findings (
    id TEXT PRIMARY KEY,
    discovered_at TEXT NOT NULL,
    title TEXT NOT NULL,
    query_json TEXT NOT NULL,
    effect_size REAL,
    n INTEGER,
    significance REAL,
    surprising INTEGER DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_workouts_user_date ON workouts(user_id, date);
  CREATE INDEX IF NOT EXISTS idx_sets_workout ON sets(workout_id);
  CREATE INDEX IF NOT EXISTS idx_sets_user_exercise ON sets(user_id, exercise_id);
  CREATE INDEX IF NOT EXISTS idx_daily_log_user_date ON daily_log(user_id, date);
  CREATE INDEX IF NOT EXISTS idx_activity_log_user_date ON activity_log(user_id, date);
  CREATE INDEX IF NOT EXISTS idx_body_metrics_user_date ON body_metrics_history(user_id, date);
  CREATE INDEX IF NOT EXISTS idx_prs_user_exercise ON prs(user_id, exercise_id);
  CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
  CREATE INDEX IF NOT EXISTS idx_reactions_workout ON reactions(workout_id);
  CREATE INDEX IF NOT EXISTS idx_comments_workout ON comments(workout_id);
  CREATE INDEX IF NOT EXISTS idx_uep_user_week ON user_exercise_profile(user_id, week);
  CREATE INDEX IF NOT EXISTS idx_uep_exercise_week ON user_exercise_profile(exercise_id, week);
  CREATE INDEX IF NOT EXISTS idx_usp_user_week ON user_systemic_profile(user_id, week);
`)

const exerciseCount = db.prepare('SELECT COUNT(*) as n FROM exercises').get([]).n
if (exerciseCount === 0) {
  const insert = db.prepare(`
    INSERT INTO exercises (id, name, primary_muscle, secondary_muscle, movement_pattern, equipment_type, force_vector, bilateral)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  EXERCISES_SEED.forEach(ex => {
    insert.run([
      ex.id, ex.name, ex.primary_muscle, ex.secondary_muscle ?? null,
      ex.movement_pattern, ex.equipment_type, ex.force_vector, ex.bilateral ? 1 : 0,
    ])
  })
  console.log(`Seeded ${EXERCISES_SEED.length} exercises`)
}

function runQuery(sql, params = []) {
  return db.prepare(sql).run(params)
}

function getOne(sql, params = []) {
  return db.prepare(sql).get(params)
}

function getAll(sql, params = []) {
  return db.prepare(sql).all(params)
}

module.exports = { db, runQuery, getOne, getAll }
