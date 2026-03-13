# Frontend Setup

This frontend is a clinician-facing React demo for synthetic case review only. It requires the FastAPI backend from this repository to be running on `http://localhost:8000`.

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- Backend API running locally

## Install

```bash
cd frontend
npm install
```

## Run

```bash
npm run dev
```

The Vite dev server starts on `http://localhost:5173`.

## Backend Dependency

In a separate terminal, start the backend from the repository root:

```bash
cd backend
PYTHONPATH=. uvicorn app.main:app --reload --port 8000
```

## Build

```bash
npm run build
```

## Environment Override

If the backend is not running on `http://localhost:8000`, set:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

## Safety Notes

- Synthetic cases only
- Clinician-facing only
- Crisis cases lock routine content and hide genomics/discussion sections
- No treatment, dosing, or risk-score outputs
