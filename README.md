# AI Study Tracker

A complete, full-stack student productivity application built with Python (FastAPI), PostgreSQL, Vanilla TypeScript, HTML, and CSS. 

This project provides a clean, modern, and responsive interface without relying on frontend frameworks like React or Tailwind, demonstrating robust architectural skills and pure web fundamentals.

## Features
- **Dashboard**: Quick overview of progress, tasks, and today's schedule.
- **Tasks Management**: Track assignments, deadlines, and priorities.
- **Schedule Management**: Plan study sessions and view upcoming classes.
- **Notes**: Store and manage rich study materials.
- **AI Summaries**: Quickly generate summaries from long notes (Mocked AI implementation).
- **Reminders**: Set alerts for important deadlines and events.
- **Progress Tracking**: Visualize task completion rates.

## Technology Stack
- **Frontend**: HTML5, Vanilla CSS3 (Custom Variables, Glassmorphism), plain TypeScript (compiled to ES2022).
- **Backend**: Python 3, FastAPI, Uvicorn.
- **Database**: PostgreSQL (psycopg2).

## Setup Instructions

### 1. Prerequisites
- Python 3.8+
- Node.js (for TypeScript compilation)
- PostgreSQL running locally

### 2. Database Configuration
Create a PostgreSQL database named `study_tracker`:
```bash
createdb study_tracker
```
Or use pgAdmin/psql to create it. Default credentials are user: `postgres`, password: `postgres`, port: `5432`. If your settings differ, update `backend/.env` or configure them in `backend/config.py`.

### 3. Backend Setup
Create a virtual environment and install dependencies:
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Initialize the database and seed it with dummy data:
```bash
python backend/seed.py
```

### 4. Frontend Setup
Install the TypeScript compiler and compile the frontend logic:
```bash
npm install
npm run build
```

### 5. Running the Application
Start the FastAPI server. It will also serve the static frontend files.
```bash
uvicorn backend.main:app --reload
```

Open your browser and navigate to: [http://127.0.0.1:8000/](http://127.0.0.1:8000/)

## Project Structure
- `backend/`: FastAPI application, routers, database connection, and Pydantic models.
- `frontend/src/`: TypeScript source files handling UI logic and API calls.
- `frontend/public/`: Static HTML, CSS, and compiled JS files served directly to the browser.
