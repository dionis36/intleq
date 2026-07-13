# INTLEQ AI Platform - Initialization Guide (UPGUIDE)

Welcome to the complete initialization guide for the INTLEQ AI Platform. This document outlines the exact, chronological steps required to spin up the Database, Backend, Frontend, and Local LLM infrastructure without errors.

---

## 🛑 Prerequisite Checklist
Before you begin, ensure your host machine has the following installed:
- **Docker Desktop / Docker Compose V2:** (Crucial for the Postgres `pgvector` database).
- **Python 3.10+**
- **Node.js 18+ & NPM**
- **Ollama:** (Installed locally at `http://localhost:11434`).

---

## 🟢 Phase 1: Database Initialization
**CRITICAL:** The platform uses Retrieval-Augmented Generation (RAG). You *cannot* use a standard SQLite database because it does not support Vector math operations (e.g., the `<->` cosine similarity operator). You must use the provided Postgres container.

1. Open a terminal in the root of the project.
2. Spin up the Postgres Vector database in detached mode:
   ```bash
   docker compose up -d
   ```
3. Verify the container is running on port `5433`:
   ```bash
   docker ps
   ```

---

## 🟢 Phase 2: Local LLM Initialization
The platform relies on Ollama to run models locally and privately.

1. Ensure the Ollama daemon is running on your machine.
   *(Note: On Linux, it often runs automatically in the background. If it's not running, you can start it by opening a new terminal tab and running `ollama serve`, or by using `sudo systemctl start ollama`)*
2. Pull the conversational LLM:
   ```bash
   ollama pull llama3.2:1b
   ```
3. Pull the embedding model (Required for RAG document chunking):
   ```bash
   ollama pull nomic-embed-text
   ```
   *(Note: If you already have these models pulled on your machine, you can safely run these `pull` commands again. They will simply do a quick verification and instantly succeed without re-downloading.)*

---

## 🟢 Phase 3: Backend Initialization
The backend is a FastAPI application that acts as the orchestration layer.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Open (or create) the `backend/.env` file and ensure it EXACTLY matches this configuration to connect to the Docker database:
   ```env
   PROJECT_NAME="INTLEQ AI Platform"
   DATABASE_URL="postgresql+asyncpg://admin:pass@localhost:5433/intleq"
   MODEL_PROVIDER="ollama"
   MODEL_NAME="llama3.2:1b"
   OLLAMA_HOST="http://localhost:11434"
   ```
3. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
4. Install the backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
5. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   *Note: Upon startup, the FastAPI `lifespan` context manager will automatically connect to Postgres and generate all necessary tables.*

---

## 🟢 Phase 4: Frontend Initialization
The frontend is a React + Vite Single Page Application.

1. Open a *new* terminal tab and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the Node modules:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

---

## 🚀 Final Verification
Once all services are running:
1. Open your browser to `http://localhost:5173`.
2. Navigate to `http://localhost:8000/docs` to view the interactive Backend Swagger API.
3. Test the RAG pipeline by uploading a `.txt` or `.md` file in the Chat interface. If it succeeds without an SQL error, your Postgres connection is working perfectly!
