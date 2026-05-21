# 🏃 SportIQ — AI-Powered Sports Talent Assessment Platform

> Analyze athlete fitness tests using smartphone camera + MediaPipe Pose + AI scoring

![SportIQ](https://img.shields.io/badge/AI-MediaPipe%20Pose-22d3ee?style=flat-square) ![ML](https://img.shields.io/badge/ML-GradientBoosting-a855f7?style=flat-square) ![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square) ![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=flat-square)

---

## 📐 System Architecture

```
┌──────────────────────────────────────────┐
│         React + Vite Frontend            │
│  TailwindCSS · Framer Motion · Recharts  │
│         (Deployed: Vercel)               │
└───────────────┬──────────────────────────┘
                │ Axios REST API
┌───────────────▼──────────────────────────┐
│       Python FastAPI Backend             │
│   MediaPipe · OpenCV · scikit-learn      │
│         (Deployed: Render)               │
└───────────────┬──────────────────────────┘
                │ Motor (async)
┌───────────────▼──────────────────────────┐
│         MongoDB Atlas                    │
│  athletes · assessments · scores         │
└──────────────────────────────────────────┘
```

## 🎯 Features

| Feature | Details |
|---------|---------|
| **Pose Detection** | MediaPipe 33-landmark body tracking |
| **5 Fitness Tests** | Sit-ups, Vertical Jump, Sprint, Shuttle Run, Flexibility |
| **AI Scoring** | GradientBoostingRegressor (0–100 score) |
| **Athlete Tiers** | Bronze / Silver / Gold / Platinum |
| **Dashboard** | Radar, Line & Bar charts (Recharts) |
| **Progress Tracking** | All assessments stored in MongoDB |

---

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt

# Copy and configure environment variables
cp .env.example .env
# → Edit MONGODB_URL with your Atlas connection string

# Train the ML model (first time only)
python ml/train.py

# Start the API server
uvicorn main:app --reload --port 8000
# → API Docs: http://localhost:8000/docs
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
# → App: http://localhost:5173
```

---

## 📁 Project Structure

```
Sports_Talent_Tests/
├── backend/
│   ├── main.py                  # FastAPI entry point
│   ├── config.py                # Environment config
│   ├── requirements.txt
│   ├── routers/
│   │   ├── athletes.py          # Athlete CRUD
│   │   ├── assessments.py       # Video upload + analysis
│   │   └── pose.py              # Real-time frame analysis
│   ├── services/
│   │   ├── pose_service.py      # MediaPipe wrapper
│   │   ├── movement_analysis.py # 5 test algorithms
│   │   └── scoring_service.py   # ML orchestration
│   ├── ml/
│   │   ├── train.py             # Model training
│   │   ├── scorer.py            # Inference
│   │   └── model.pkl            # Trained model
│   ├── models/schemas.py        # Pydantic schemas
│   ├── database/mongo.py        # MongoDB connection
│   └── utils/
│       ├── biomechanics.py      # Joint angle math
│       └── video_utils.py       # Frame extraction
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── Home.jsx          # Landing page
        │   ├── Athletes.jsx      # Athlete registry
        │   ├── NewAthlete.jsx    # Registration form
        │   ├── Assessment.jsx    # Camera + recording
        │   ├── Results.jsx       # Score + metrics
        │   └── Dashboard.jsx     # Analytics charts
        ├── components/
        │   ├── Navbar.jsx
        │   ├── TierBadge.jsx
        │   ├── Toast.jsx
        │   └── Charts/           # Radar, Line, Bar
        ├── store/useAppStore.js  # Zustand state
        └── api/client.js         # Axios client
```

---

## 🤖 Movement Analysis Algorithms

| Test | Algorithm |
|------|-----------|
| **Sit-Ups** | Hip angle state machine (>140°=down, <70°=up) |
| **Vertical Jump** | Ankle Y-displacement × calibration factor |
| **Sprint** | Hip landmark crossing L→R edge, time ÷ FPS |
| **Shuttle Run** | X-velocity sign flip reversals per second |
| **Flexibility** | Spine lean angle at maximum forward reach |

---

## 🧠 ML Model

- **Algorithm**: `GradientBoostingRegressor` (scikit-learn)
- **Features**: rep_count, jump_height_cm, sprint_speed, agility_score, flexibility_angle
- **Output**: fitness_score (0–100) + tier (Bronze/Silver/Gold/Platinum)
- **Training**: 800 synthetic athlete records, age-stratified
- **Metrics**: MAE < 3.5, R² > 0.96

---

## 🌐 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/athletes` | Register athlete |
| `GET` | `/athletes` | List all athletes |
| `GET` | `/athletes/{id}` | Get athlete + latest score |
| `POST` | `/assessments/upload` | Upload video → analyze → score |
| `GET` | `/assessments/{athlete_id}` | Get athlete history |
| `POST` | `/pose/analyze-frame` | Real-time frame analysis |

**Swagger UI**: `http://localhost:8000/docs`

---

## ☁️ Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# deploy via vercel.com or vercel CLI
# Set VITE_API_URL=https://your-render-api.onrender.com
```

### Backend → Render
```yaml
# render.yaml (included)
services:
  - type: web
    name: sportiq-api
    runtime: python
    buildCommand: pip install -r requirements.txt && python ml/train.py
    startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Database → MongoDB Atlas
1. Create free M0 cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Copy connection string → paste in `.env` as `MONGODB_URL`
3. Allow all IPs (0.0.0.0/0) for Render deployment

---

## 🏆 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 8 |
| Styling | TailwindCSS v4 |
| Animation | Framer Motion |
| State | Zustand |
| Charts | Recharts |
| HTTP Client | Axios |
| Backend | Python FastAPI |
| CV | MediaPipe Pose + OpenCV |
| ML | scikit-learn |
| Database | MongoDB Atlas (Motor async) |
| Deployment | Vercel + Render + Atlas |

---

## 📄 License

MIT — Built for academic/college AI project demonstration.
