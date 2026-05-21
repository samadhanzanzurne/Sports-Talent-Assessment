"""
train.py — Generate synthetic athlete data and train a GradientBoostingRegressor
to produce fitness scores (0-100) and tier labels.
Run this once:  python backend/ml/train.py
"""
import numpy as np
import joblib
import os
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MinMaxScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error, r2_score

# ── Reproducible seed ──────────────────────────────────────────────
np.random.seed(42)
N = 800  # synthetic athlete count

# ── Generate realistic synthetic data ──────────────────────────────
# Age-stratified: youth 10-14 weaker, senior 15-20 stronger
ages = np.random.randint(10, 22, N)
age_factor = (ages - 10) / 12   # 0..1

rep_count       = np.clip(age_factor * 40 + np.random.normal(0, 8, N), 0, 60)
jump_height_cm  = np.clip(age_factor * 55 + np.random.normal(0, 10, N), 5, 85)
sprint_speed    = np.clip(age_factor * 7  + np.random.normal(0, 1.5, N), 1, 12)
agility_score   = np.clip(age_factor * 70 + np.random.normal(0, 15, N), 0, 100)
flexibility_ang = np.clip(age_factor * 50 + np.random.normal(0, 12, N), 0, 90)

X = np.column_stack([rep_count, jump_height_cm, sprint_speed, agility_score, flexibility_ang])

# Ground-truth score: weighted sum with noise
fitness_score = (
    rep_count       / 60  * 20 +
    jump_height_cm  / 85  * 25 +
    sprint_speed    / 12  * 25 +
    agility_score   / 100 * 20 +
    flexibility_ang / 90  * 10
) * 100
fitness_score = np.clip(fitness_score + np.random.normal(0, 3, N), 0, 100)

# ── Train/test split ───────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(X, fitness_score, test_size=0.2, random_state=42)

# ── Model pipeline ─────────────────────────────────────────────────
pipeline = Pipeline([
    ("scaler", MinMaxScaler()),
    ("model", GradientBoostingRegressor(
        n_estimators=200,
        max_depth=4,
        learning_rate=0.08,
        subsample=0.85,
        random_state=42
    ))
])

pipeline.fit(X_train, y_train)
preds = pipeline.predict(X_test)

# ── Metrics ────────────────────────────────────────────────────────
mae = mean_absolute_error(y_test, preds)
r2  = r2_score(y_test, preds)
print(f"✅ Model trained   MAE={mae:.2f}   R²={r2:.4f}")

# ── Save ───────────────────────────────────────────────────────────
model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
joblib.dump(pipeline, model_path)
print(f"💾 Saved to {model_path}")
