# INTLEQ AI Platform - Backend Documentation (Phase 2)

This document serves as the complete technical documentation for the backend architecture established in Phase 2. The platform is designed using the **Single Responsibility Principle**, **Dependency Injection**, and the **Strategy Pattern**.

## 🏗️ Architecture Overview (Modules 2.1 - 2.7)

### Module 2.1: The Core Foundation & Config Layer
**Purpose:** Bootstraps the application, loads environment variables safely, and configures observability.
* `backend/.env`: Stores raw secrets and local configurations (e.g., `OLLAMA_HOST`, `DATABASE_URL`).
* `backend/app/core/config.py`: Uses `pydantic-settings` to validate and type-check the `.env` variables into a global `settings` object.
* `backend/app/core/logger.py`: Initializes the Python structured logger to mirror all standard output into `logs/app.log` (Fulfills Task 8 compliance).
* `backend/main.py`: The FastAPI application entrypoint. It features the Lifespan Context Manager that automatically generates database tables upon startup.

### Module 2.2: The Storage Layer
**Purpose:** Handles all physical database persistence. This layer is completely agnostic to AI logic.
* `backend/app/database/connection.py`: Establishes the SQLAlchemy engine and `sessionmaker`. Exposes the `get_db()` dependency.
* `backend/app/models/base.py`: Declares the SQLAlchemy `Base`.
* `backend/app/models/interaction.py`: Defines the `InteractionLog` table schema containing `id`, `question`, `answer`, `timestamp`, and `error`. 

### Module 2.3: The AI Service Layer (Strategy Pattern)
**Purpose:** Abstracts the LLM interactions so the core application never hardcodes a specific provider.
* `backend/app/llm/provider_base.py`: The `BaseLLMProvider` abstract interface mandating the `generate()` function.
* `backend/app/llm/ollama_provider.py`: The concrete implementation that uses `httpx.AsyncClient` to asynchronously ping the local Ollama instance. Handles timeouts and connection drops gracefully.
* `backend/app/llm/factory.py`: The `get_llm_provider()` factory method that dynamically injects the correct class based on the `.env` file.

### Module 2.4: The Business Layer (Services)
**Purpose:** The intelligent orchestrators of the platform.
* `backend/app/chat/prompt_service.py`: Standardizes the formatting of the System Prompt and User Context.
* `backend/app/chat/memory_service.py`: Stubbed service for fetching past conversations.
* `backend/app/chat/chat_service.py`: The master conductor. It receives dependencies (DB, LLM, Prompts) and coordinates the flow: Fetch History -> Build Prompt -> Generate LLM Answer -> Log to Text File -> Save to Database -> Return JSON.

### Module 2.5: The API Layer
**Purpose:** Pure HTTP routing and validation.
* `backend/app/schemas/chat.py`: Pydantic `BaseModel` schemas (`AskRequest`, `AskResponse`) that strictly validate incoming payloads and shape outgoing JSON.
* `backend/app/api/endpoints/chat.py`: Contains the `POST /api/ask` route. It utilizes a `get_chat_service` dependency factory to instantly wire up the Business Layer, keeping the route itself incredibly tiny (3 lines of logic).

### Module 2.6: Validation & Verification Layer
**Purpose:** Automated integration testing to prove pipeline resilience.
* `backend/tests/test_api.py`: Contains standard `pytest` functions utilizing FastAPI's `TestClient`. It tests the Health Check, boundary error validation (Empty String HTTP 400), and the complete End-to-End LLM execution pipeline.

### Module 2.7: API Documentation & Swagger
**Purpose:** Enterprise-grade interactive documentation automatically generated from the Python code.
* `backend/main.py`: Configured with custom OpenAPI tags, title, and descriptions.
* **Swagger UI:** Accessible out-of-the-box at `http://localhost:8000/docs`.

---

## 🏗️ Architecture Overview (Modules 3.1 - 3.8)

### Module 3.1: JWT Authentication & Authorization System
**Purpose:** Secures the platform via role-based access control (RBAC).
* `backend/app/core/security.py`: Uses `passlib` and `PyJWT` for password hashing and stateless token verification.
* `backend/app/api/dependencies.py`: Exposes `get_current_user` and `get_current_admin` dependencies to easily lock down endpoints.

### Module 3.2: Local Infrastructure & PostgreSQL Setup
**Purpose:** Database containerization and non-blocking I/O.
* `docker-compose.yml`: Spins up a `pgvector/pgvector:pg16` container.
* `backend/app/database/connection.py`: Uses `asyncpg` to implement asynchronous SQLAlchemy, guaranteeing the FastAPI event loop is never blocked by database queries.

### Module 3.3 & 3.4: RAG Pipeline (Ingestion & Retrieval)
**Purpose:** Allows the LLM to access physical documents.
* `backend/app/rag/embeddings_service.py`: Uses the `nomic-embed-text` Ollama model to convert text chunks into vector embeddings.
* `backend/app/rag/retrieve_service.py`: Computes L2 distances dynamically pull the closest semantic chunks into the prompt context.

### Module 3.5: User Document Upload & Context Limits
**Purpose:** Safeguards the local hardware from context window crashes.
* `backend/app/upload/parser_service.py`: Extracts text from uploaded files.
* **Context Sieve:** Dynamically validates the payload against `MAX_UPLOAD_CHARS` from the `.env`. If a file exceeds the threshold, it is cleanly rejected with a 400 error to prevent LLM OOM faults.

### Module 3.6: Feedback & Strict Evaluation Logging
**Purpose:** Fulfills the rubric requirement for feedback logs.
* `backend/app/api/endpoints/eval.py`: Contains the `POST /api/eval/rate` endpoint. It simultaneously updates the `InteractionLog` in the PostgreSQL database and asynchronously appends the record to a physical `logs/evaluation_feedback.jsonl` file.

### Module 3.7 & 3.8: Validation & Documentation
**Purpose:** Ensures enterprise readiness.
* `backend/tests/test_phase3.py`: Validates JWT loops, unauthorized rejections, and forcefully triggers the Context Window Sieve to prove system boundaries.
* **Swagger UI:** Heavily categorized using `tags_metadata` in `main.py` for immediate, interactive onboarding.

---

## 🚀 Execution & Testing Commands

### Running the Application
To start the backend platform locally with hot-reloading enabled:
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload
```
Once running, you can immediately test the endpoints interactively by navigating to [http://localhost:8000/docs](http://localhost:8000/docs).

### Running the Test Suite
To execute the automated API validation pipelines (Fulfills Task 5):
```bash
cd backend
source venv/bin/activate
pytest tests/test_api.py -v
```
This will run the entire suite and output a detailed pass/fail matrix proving system viability.
