# Ottran AI

**Ottran AI** is a full-stack, real-time intelligent video surveillance and public safety analytics platform. It combines computer vision pipelines (person detection, multi-object tracking, crowd density estimation, behavioral anomaly analysis, and facial recognition for missing persons) with a FastAPI backend, MySQL persistence, and a modern React + TypeScript operations dashboard.

---

## Key Features

- **Real-Time Person Detection & Tracking**: Detects and tracks individuals across live RTSP/video streams using Ultralytics YOLO (`yolov8s.pt`) and ByteTrack (`bytetrack.yaml`).
- **Crowd Analytics & Density Heatmaps**: Computes zone-level person counts, occupancy percentages, density levels, and real-time visual heatmaps.
- **Behavior & Anomaly Detection**: Analyzes movement trajectories and behavioral anomalies to surface suspicious or high-risk activity.
- **Missing Person Facial Recognition**: Registers missing person profiles with InsightFace (`buffalo_l`) embeddings and matches faces against incoming frames using cosine similarity.
- **Dynamic Risk & Safety Index**: Aggregates crowd counts, active alerts, and behavioral signals into a live Safety Index and risk level (`SAFE` / `LOW` / `MEDIUM` / `HIGH` / `CRITICAL`).
- **Alerting & Reporting**: Throttled real-time alert generation with status workflows (`NEW`, etc.), incident timelines, and downloadable CSV/PDF reports.
- **Operations Dashboard**: Role-protected web interface with live camera views, camera management, crowd analytics charts, missing persons registry, incident timeline, alerts, and reports.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, SQLAlchemy, PyMySQL, Pydantic Settings, Python-JOSE (JWT), Passlib (bcrypt), ReportLab |
| **AI / Computer Vision** | Ultralytics YOLO, ByteTrack, OpenCV, InsightFace (`buffalo_l`), ONNX Runtime, Pandas, NumPy |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, TanStack React Query, Axios, Recharts, Lucide React |
| **Database** | MySQL |

---

## Project Structure

```text
Ottran_AI/
├── backend/
│   ├── ai_services/
│   │   ├── behavior/        # Trajectory, movement, anomaly & behavior analysis
│   │   ├── common/          # Camera manager, frame cache, video stream, HUD overlays
│   │   ├── crowd/           # Crowd counter, density, occupancy & heatmap generation
│   │   ├── detection/       # YOLO detector wrappers
│   │   ├── face/            # InsightFace detection, embedding & matching
│   │   ├── pipelines/       # RealtimePipeline & MissingPersonPipeline
│   │   ├── risk/            # Risk engine, safety index & alert generator
│   │   └── tracking/        # ByteTrack integration & tracker utilities
│   ├── app/
│   │   ├── api/             # FastAPI routers (auth, cameras, video, alerts, face, crowd, risk, reports)
│   │   ├── core/            # Config, constants, database, logger, security
│   │   ├── middleware/      # Auth & request logging middleware
│   │   ├── models/          # SQLAlchemy ORM models
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── services/        # Business logic services
│   │   ├── utils/           # File, time & PDF generation utilities
│   │   └── main.py          # FastAPI application entrypoint
│   ├── scripts/             # DB creation & admin user seeding scripts
│   └── requirements.txt
├── database/
│   ├── schema.sql           # MySQL database schema
│   ├── seed.sql             # Initial seed data
│   └── migrations/
├── frontend/
│   ├── src/
│   │   ├── components/      # Shared layout & UI components
│   │   ├── pages/           # Overview, Live Cameras, Crowd, Missing Persons, Alerts, Reports, etc.
│   │   ├── services/        # Axios API client with JWT interceptor
│   │   └── App.tsx          # Routes & protected dashboard layout
│   ├── package.json
│   └── vite.config.ts
├── scripts/
│   ├── download_models.py   # Downloads/places YOLO & InsightFace model weights
│   ├── create_database.py
│   ├── seed_database.py
│   └── test_camera.py
├── tests/                   # Unit & integration tests (pytest)
├── datasets/                # Sample images, test videos & dataset folders
└── docs/                    # Architecture, API, database, setup & user docs
```

---

## Getting Started

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **MySQL** 8.0+

### 1. Clone the Repository

```bash
git clone https://github.com/mohamed-naveed/Ottran_AI.git
cd Ottran_AI
```

### 2. Database Setup

Start your MySQL server and initialize the `ottran_ai` database using `database/schema.sql`:

```bash
mysql -u root -p < database/schema.sql
```

*(Alternatively, run `python backend/scripts/create_database.py` after configuring your MySQL credentials.)*

### 3. Backend Setup

Create a virtual environment, install dependencies, and configure environment variables:

```bash
cd backend
python -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `backend/.env` file:

```env
PROJECT_NAME="Ottran AI API"
DATABASE_URL="mysql+pymysql://root:password@localhost:3306/ottran_ai"
SECRET_KEY="your-super-secret-jwt-key"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Download/prepare the AI model weights (`yolov8s.pt` and InsightFace `buffalo_l`):

```bash
cd ..
python scripts/download_models.py
```

Seed the default admin user (`username: admin`, `password: adminpassword`):

```bash
cd backend
python scripts/seed_user.py
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000` and interactive Swagger docs at `http://localhost:8000/docs`.

### 4. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:8000`.

---

## API Overview

All API endpoints are mounted under `/api`:

| Prefix | Description |
| :--- | :--- |
| `/api/auth` | User login (OAuth2/JWT) and registration |
| `/api/cameras` | CRUD operations for RTSP/video camera feeds |
| `/api/video` | Video stream processing and annotated feed endpoints |
| `/api/alerts` | Alert listing and status updates |
| `/api/faces` | Missing person registration and facial matching |
| `/api/crowd` | Crowd summary, zone counts, and density analytics |
| `/api/risk` | Current safety index and risk level assessment |
| `/api/reports` | Summary metrics, daily/severity breakdowns, and CSV/PDF exports |

---

## Running Tests

From the project root (with your Python virtual environment activated):

```bash
pytest tests/
```
