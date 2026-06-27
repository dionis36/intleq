# INTLEQ AI Platform - Implementation Roadmap

This document serves as the master blueprint for building INTLEQ, our self-hosted LLM application. By treating this project as an **AI Platform** rather than a simple chatbot, we will implement a highly modular, professional-grade system using FastAPI, PostgreSQL (with pgvector), React (with Tailwind CSS), and Ollama.

---

## 🏛️ Core Design Philosophy: "Container-First" (Docker-Ready)

**Crucial Engineering Standard:** Throughout all phases, we will write code **as if Docker already exists**, even before we actually write the `Dockerfile` in Phase 5. This means:

✔ **Environment Variables:** All secrets and dynamic configs live in a `.env` file.
✔ **Configuration Classes:** Python `pydantic-settings` will manage configuration (no scattered `os.getenv()`).
✔ **Relative Paths:** Absolute/OS-specific paths (e.g., `C:\Users\` or `/home/dio/`) are strictly forbidden. Use `pathlib` relative to the project root.
✔ **No Assumptions About Localhost:** Services (like DB or LLM) will be referenced via configurable hostnames (e.g., `OLLAMA_HOST=http://localhost:11434`), so changing it to `http://host.docker.internal:11434` or `db:5432` takes exactly zero code changes.

---

## 🏗️ Master Monorepo Structure

We will use a modern monorepo structure. All code, configuration, and documentation will live here.

```text
intleq/
├── backend/                  
│   ├── app/
│   │   ├── api/              
│   │   ├── auth/             
│   │   ├── core/             
│   │   ├── database/         
│   │   ├── llm/              
│   │   ├── models/           
│   │   ├── rag/              
│   │   ├── schemas/          
│   │   └── services/         
│   ├── tests/                
│   ├── .env.example          
│   ├── Dockerfile            
│   ├── main.py               
│   └── requirements.txt      
│
├── frontend/                 
│   ├── src/
│   │   ├── components/       
│   │   ├── context/          
│   │   ├── pages/            
│   │   ├── services/         
│   │   └── index.css         
│   ├── package.json
│   └── vite.config.js
│
├── docs/                     
├── README.md                 
└── ROADMAP.md                
```

---

## 🛤️ Phase-by-Phase Execution Plan (Detailed Breakdown)

### Phase 1: Environment Foundation & LLM Setup
**Goal:** Establish the development environment and verify the local LLM is functioning. *(Assignment Tasks 1 & 2)*

* **Step 1.1: Local Repository Scaffolding:** Create the root folder, `backend`, and `frontend` directories. Initialize git.
* **Step 1.2: Python Environment Setup:** Create `venv`, activate it, and install foundational libraries (`fastapi`, `uvicorn`, `pydantic`). Take **Screenshot 1**.
* **Step 1.3: LLM Installation:** Install the Ollama CLI.
* **Step 1.4: Model Acquisition & Test:** Run `ollama run llama3.2:1b`. Verify it responds via terminal. Take **Screenshot 2 & 3**.

---

### Phase 2: Core Platform Backend (FastAPI & Database)
**Goal:** Build the backbone of the platform using clean architecture. *(Assignment Tasks 3, 7, 8)*

* **Step 2.1: FastAPI Foundation (`app/main.py` & `app/core/`):** 
  * Initialize the FastAPI app. 
  * Configure CORS middleware. 
  * Implement the `/health` endpoint. 
  * Set up the global `logger` (writing to `logs/app.log`) to record all interactions.
* **Step 2.2: Database Integration (`app/database/` & `app/models/`):** 
  * Install `SQLAlchemy` and `asyncpg` (or `psycopg2`).
  * Configure the PostgreSQL connection URI.
  * Create the `InteractionLog` SQLAlchemy model (columns: `id`, `user_id`, `question`, `answer`, `timestamp`, `error`).
* **Step 2.3: The LLM Strategy Pattern (`app/llm/`):** 
  * Create an abstract base class `BaseLLMProvider`.
  * Create the `OllamaProvider` implementation that uses `httpx` to send asynchronous HTTP requests to `http://localhost:11434/api/generate`.
* **Step 2.4: Orchestration Layer (`app/services/chat_service.py`):** 
  * Create a service that accepts a user string, invokes the `OllamaProvider`, and automatically logs the request and response via the DB session.
* **Step 2.5: The API Controller (`app/api/routes.py` & `app/schemas/`):** 
  * Define Pydantic models `AskRequest` and `AskResponse`.
  * Build the `POST /ask` endpoint. 
  * **Error Handling Implementation:** Add `try/except` blocks to handle: 1) Empty queries (return `400 Bad Request`), 2) LLM timeout/unreachable (return `503 Service Unavailable`).

---

### Phase 3: The "AI Platform" Features (Auth, RAG, File Upload)
**Goal:** Implement the complex platform features that elevate the project. *(Assignment Bonus Marks A, B, D, E)*

* **Step 3.1: JWT Authentication System (`app/auth/`):** 
  * Create a `User` database model (columns: `id`, `email`, `password_hash`, `role`). 
  * Build `POST /auth/login` to return a JWT. 
  * Implement `Depends(get_current_user)` to secure specific routes. (Leave `/ask` accessible to "Guests", but restrict bonus features).
* **Step 3.2: PostgreSQL pgvector Setup (`app/database/`):** 
  * Enable the `pgvector` extension in the database. 
  * Create the `FAQChunk` SQLAlchemy model with a `Vector` column for embeddings.
* **Step 3.3: The Knowledge Ingestion Pipeline (`app/rag/ingest.py`):** 
  * Create a protected endpoint `POST /admin/ingest-faq`. 
  * Write a function to parse a dummy "University Handbook.md", split it into 500-character chunks, use a local embedding model (e.g., `all-MiniLM-L6-v2` or Ollama embeddings) to vectorize the chunks, and save them to the `FAQChunk` table.
* **Step 3.4: RAG Retrieval Integration (`app/rag/retrieve.py`):** 
  * Implement the semantic search: Given a question, embed it, run an L2 distance query against the DB, and return the top 3 most relevant text chunks. 
  * Update `ChatService` to inject this context into the LLM Prompt.
* **Step 3.5: User Document Upload (`app/api/uploads.py`):** 
  * Create `POST /upload/document` (protected route for Students). 
  * Parse uploaded `.txt` or `.md` files. Store the text temporarily (in-memory or DB) linked to the user's current session so the LLM can answer questions about the specific file.
* **Step 3.6: Feedback & Evaluation (`app/api/eval.py`):** 
  * Create `POST /eval/rate`. Accepts `log_id` and a rating (`Good`, `Average`, `Poor`). Updates the `InteractionLog` DB row with the feedback.

---

### Phase 4: Premium Frontend UI (React + Tailwind)
**Goal:** Build a stunning, professional UI that seamlessly connects to all backend services. *(Assignment Task 4)*

* **Step 4.1: Project Scaffold & Theming:** 
  * Setup Vite + React + Tailwind CSS. 
  * Define a premium color palette (glassmorphism effects, modern typography). Install `lucide-react` for icons and `axios` for API calls.
* **Step 4.2: Auth & Context Management:** 
  * Build the React Context for Authentication. 
  * Create the Login page UI and Guest routing.
* **Step 4.3: Main Chat Dashboard UI:** 
  * Build a dynamic chat window. 
  * Implement a "Loading..." spinner while waiting for the LLM. 
  * Implement "Error" toast notifications if the backend is down (Red alerts).
* **Step 4.4: Document & RAG UI Integration:** 
  * Add a Sidebar/Drawer for authenticated users. 
  * Create a slick Drag-and-Drop file upload component for `.md`/`.txt` files.
* **Step 4.5: Response Evaluation Components:** 
  * Beneath each LLM response bubble, render 👍 👎 (or Good/Avg/Poor) buttons that trigger the `/eval/rate` endpoint when clicked.

---

### Phase 5: Testing, Prompt Engineering & Dockerization
**Goal:** Prove the system's reliability and deployability. *(Assignment Tasks 5, 6, Bonus C)*

* **Step 5.1: Automated API Testing (`tests/test_api.py`):** 
  * Install `pytest` and `httpx`. 
  * Write test cases: `test_health_endpoint()`, `test_ask_empty_question_fails()`, `test_ask_valid_question_succeeds()`. 
  * Run the script and capture the output screenshot.
* **Step 5.2: System Prompt Engineering (`app/llm/prompts.py`):** 
  * Define a strict System Prompt: *"You are an official University Advisor. Be concise. Only use the provided context."* 
  * Compare outputs before and after applying this prompt constraint and document the difference.
* **Step 5.3: Containerization (`backend/Dockerfile`):** 
  * Write a production-ready `Dockerfile` (Base image `python:3.10-slim`). 
  * Expose port 8000 and set the `uvicorn` entrypoint. 
  * (Optional) Create a `docker-compose.yml` to spin up PostgreSQL and the FastAPI backend together.

---

### Phase 6: Final Review & Report Compilation
**Goal:** Prepare the final submission.

* **Step 6.1:** Gather all captured screenshots into `docs/screenshots/`.
* **Step 6.2:** Draft the 4-6 page technical report and the "Industry Production Reflection".
* **Step 6.3:** Finalize `README.md` with explicit local setup instructions.
* **Step 6.4:** Zip the repository.
