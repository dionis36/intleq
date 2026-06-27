# Executive Summary

We propose designing **INTLEQ**, a Self-Hosted University Student Support Assistant powered by a locally hosted Large Language Model (LLM), integrated via a robust full-stack pipeline. The system will allow students to ask questions (registration, library services, calendars, etc.) through a simple web interface. Under the hood, a **FastAPI** backend will handle requests, invoke the LLM for answers, and return responses. The architecture is modular: the frontend (React + Tailwind CSS), backend API, LLM inference service, database, and ancillary services (logging, monitoring) each have defined roles. The design follows industry best practices: an **AI Platform** orchestration layer, the **Strategy Pattern** for LLM abstraction, and a **Container-First** development philosophy.

Key design choices include a relational database (**PostgreSQL with pgvector**) for structured data, logs, and RAG embeddings. We compare alternatives (SQL vs NoSQL vs vector stores, messaging systems, cloud vs on-prem, auth schemes) in tables and justify recommendations. We have definitively chosen a hybrid authentication approach (Guest vs Student/Admin), native FastAPI `BackgroundTasks` (to avoid Celery/Redis over-engineering), and an `Ollama` local LLM backend. Security follows NIST guidelines: TLS encryption in transit, JWT for authentication/authorization, and encryption at rest for sensitive data. Monitoring (Prometheus/Grafana) and logging (centralized ELK or cloud logging) ensure observability. The design handles scalability (horizontal scaling of stateless API, GPU inference nodes) and high availability.

An implementation timeline (Mermaid Gantt below) covers planning through deployment. We estimate a team (~5–7 FTEs) over ~3–4 months. Cost scenarios range from a low-cost self-hosted prototype (using existing hardware, open-source tools) to a higher-end setup. Ongoing maintenance and an operational runbook ensure reliability. The result is a comprehensive System Design Document (SDD) guiding phased development and deployment.

```mermaid
gantt
    dateFormat  YYYY-MM-DD
    title Implementation Timeline
    section Phases
    Planning & Requirements :done, 2026-07-01, 14d
    Architecture & Design   :active, 2026-07-15, 14d
    Backend Implementation  :         2026-07-29, 28d
    Frontend Implementation :         2026-08-26, 21d
    Testing & QA            :         2026-09-16, 14d
    Deployment & Monitoring :         2026-09-30, 7d
    Handoff & Maintenance   :         2026-10-07, 7d
```

**Key Recommendations:** Use a modular service-oriented architecture (FastAPI + Uvicorn for concurrency). Store structured data, logs, and vector embeddings in PostgreSQL (with pgvector). Implement the Strategy Pattern so the backend orchestrator is decoupled from the specific LLM engine. Write all code with a "Container-First" philosophy (environment variables, relative paths) ready for Docker deployment. The phased implementation balances speed-to-prototype with production robustness. 

## 1. System Purpose and Scope

**INTLEQ** aims to provide 24/7 automated Q&A for students on university services (course registration, library, fees, etc.). By integrating domain knowledge, it offers *contextual, personalized* answers, rather than generic responses. Rather than treating this as a simple chatbot, it is designed as an **AI Platform**, where the chatbot is simply the first client. 

**Core Functions:**  
- **Accept user queries** via a premium web UI.  
- **Process queries**: backend validates/authenticates, retrieves context via pgvector RAG, and invokes LLM inference via the Strategy Pattern.  
- **Answer generation**: LLM produces a response.  
- **Deliver response**: Show answer in UI, allow user feedback, and log the interaction.  

**Non-Functional Requirements:**  
- **Performance:** Fast response (<2–3 seconds per query ideally). Use optimized CPU/GPU for speed.  
- **Scalability:** Support concurrent users (assume ~100–200 users/day, spiking to maybe 50 concurrent).  
- **Availability:** Target ~99% uptime. Use Docker container orchestration to recover from crashes.  
- **Maintainability:** Modular codebase utilizing Dependency Injection. CI/CD ensures tested releases.  
- **Security & Privacy:** Use HTTPS/TLS. JWT tokens for auth.  

## 2. High-Level Architecture

The system uses a **three-tier architecture**: 

1. **Frontend (UI):** A premium web application built with React, Vite, and Tailwind CSS presenting a chat interface to students.
2. **Backend (API):** A Python FastAPI server exposing endpoints. It handles request validation, authentication, context retrieval (RAG), and orchestrates LLM inference via a Strategy Pattern interface.
3. **LLM Service:** A local LLM (Ollama) runs as a service/process. The backend's orchestration layer calls this provider to generate answers.

Supporting components:  
- **Database:** PostgreSQL (with `pgvector` extension) stores static data (FAQs), user logs, app config, and vector embeddings for semantic search.
- **CI/CD Pipeline:** Version control (Git), automated build/test, and automated deployment to production via Docker containers.
- **Monitoring & Logging:** Prometheus and ELK/Grafana to monitor uptime, latency, errors.

```mermaid
flowchart LR
    subgraph "Clients"
        user[Student User<br/>(Web Browser/Mobile)]
    end
    subgraph "Frontend"
        UI["React + Tailwind UI"]
    end
    subgraph "Backend API"
        API["FastAPI Server"]
        Auth["Auth Service (JWT)"]
        DB[(PostgreSQL\n+ pgvector)]
    end
    subgraph "LLM Providers"
        LLM["Local LLM (Ollama)"]
        External["External (Gemini/OpenAI)"]
    end
    subgraph "DevOps & Observability"
        CI["CI/CD Pipeline"]
        MON["Monitoring"]
        LOG["Logging"]
    end

    user -->|HTTP(S) ask question| UI
    UI -->|REST API request| API
    API -->|Validate/Auth| Auth
    API -->|Fetch/Store/Search| DB
    API -->|Strategy Pattern| LLM
    LLM -->|Answer| API
    API -->|Return JSON| UI
```

## 3. Functional and Non-Functional Requirements

**Functional Requirements (FR):**  
- **FR1:** Receive free-text student questions via UI.  
- **FR2:** Process and answer queries accurately using a true Retrieval-Augmented Generation (RAG) pipeline.  
- **FR3:** Log all interactions (question, answer, metadata, user ratings) for review.  
- **FR4:** Support role-based access: Guests, Students (can upload docs/rate), Admins (can ingest FAQs).  
- **FR5:** Maintain a configuration file/environment for settings (`.env`).  

**Non-Functional Requirements (NFR):**  
- **NFR1 (Performance):** 95th percentile response time < 3 seconds (network/LLM dependent).  
- **NFR2 (Availability):** 99% uptime (accounting for maintenance windows).  
- **NFR3 (Scalability):** Horizontal scaling of API via Docker containers.  
- **NFR4 (Maintainability):** Clean architecture, Container-First philosophy (no hardcoded paths), Strategy Pattern.  
- **NFR5 (Security):** JWT tokens for auth.  

## 4. Assumptions

- **Traffic:** ~100–200 unique student queries per day; peak ~50 concurrent requests.  
- **User Auth:** Hybrid approach. Anonymous guests can ask public FAQs. Logged-in users can evaluate responses and upload personal context files.  
- **LLM Model:** We are utilizing `Ollama` running `llama3.2:1b` locally, though the Strategy Pattern allows switching models instantly.  
- **Knowledge Base:** The content comes from static university documents ingested into PostgreSQL vectors via the RAG admin pipeline.  

## 5. Data Model

The core data involves user accounts, FAQ vectors, and user interactions. We use PostgreSQL: 

- **User**(id, email, password_hash, role)
- **FaqChunk**(id, content, embedding VECTOR)
- **InteractionLog**(id, user_id, question, answer, timestamp, rating)

**Tables Comparison:** 

| Storage Option        | Strengths                                        | Weaknesses                                    |
|-----------------------|--------------------------------------------------|-----------------------------------------------|
| PostgreSQL (+ pgvector) | Strong consistency, relational queries, mature, free; pgvector adds vector search natively. | Requires schema definition. |
| MongoDB               | Flexible schema, easy JSON storage. | Complex queries slower; vector search via plugins or manual. |
| Elasticsearch         | Full-text search + vectors (with plugins). Good for hybrid queries. | Requires cluster maintenance, not ACID, best for search rather than PK-based. |
| Weaviate/Milvus/Qdrant | Built for vector search, scalable. | Adds significant system infrastructure complexity. |

**Recommendation:** Use **PostgreSQL** for core data and **pgvector** for RAG vector search. This avoids the complexity of adding Redis or standalone vector databases to the infrastructure, fitting our "competent, but not over-engineered" paradigm.

## 6. APIs and Integration Points

### 6.1 API Design

We expose a RESTful JSON API via FastAPI, utilizing Dependency Injection for the Orchestration Layer: 

**Example `ask` endpoint (Python/FastAPI):**  
```python
@app.post("/ask", response_model=AskResponse)
async def ask_question(
    request: AskRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    chat_service: ChatService = Depends(get_chat_service)
):
    try:
        # Business Layer handles RAG context and LLM Strategy execution
        answer = await chat_service.process_query(
            question=request.question,
            user=current_user
        )
        return AskResponse(answer=answer)
    except Exception as e:
        raise HTTPException(status_code=503, detail="LLM Service Unavailable")
```

### 6.2 API Security

All endpoints should require **HTTPS/TLS**. For protected endpoints, require a valid JWT in the `Authorization: Bearer` header. The system uses a Hybrid Auth Model: `/ask` accepts optional JWTs (identifying Students vs Guests), while `/admin/ingest` strictly requires Admin JWT scopes.

## 7. Architecture & Sequence Diagrams

**Sequence Diagram (RAG Query Flow):**  

```mermaid
sequenceDiagram
    participant UI as React Frontend
    participant API as FastAPI
    participant Auth as Auth Service
    participant RAG as pgvector (Postgres)
    participant LLM as BaseLLMProvider (Ollama)
    
    UI->>API: POST /ask {question, JWT token}
    API->>Auth: Validate JWT (Role: Student or Guest)
    Auth-->>API: Authorized
    API->>RAG: embed(question) & L2 Similarity Search
    RAG-->>API: return Top 3 FAQ Contexts
    API->>API: Build final Prompt (Context + Question)
    API->>LLM: generate(Prompt)
    LLM-->>API: return text
    API->>RAG: Insert InteractionLog (DB)
    API-->>UI: return Answer
```

## 8. Component Design and Implementation Choices

### 8.1 FastAPI Backend & Core Philosophy
**Choice:** FastAPI with Uvicorn.
**Philosophy:** Container-First. All configuration is handled via `pydantic-settings` pulling from `.env` files. No OS-specific paths are used. This guarantees Docker readiness.

### 8.2 LLM Service (Strategy Pattern)
**Choice:** Local Ollama (`llama3.2:1b`), but abstracted.
We load the LLM behind an interface (`BaseLLMProvider`). This decouples the application from the model. The orchestration layer simply calls `generate()`, allowing us to swap Ollama for Gemini or OpenAI without rewriting business logic.

### 8.3 Database and Storage
**Choice:** PostgreSQL with `pgvector`. Eliminates the need for external vector databases while providing enterprise-grade ACID compliance for our logs and user data.

### 8.4 Asynchronous Processing
**Choice:** FastAPI `BackgroundTasks`. 
Instead of spinning up Redis and Celery workers (which adds severe infrastructural overhead), we handle asynchronous workloads (like logging to the database after returning a response) natively within FastAPI. 

### 8.5 Authentication/Authorization
**Choice:** Hybrid JWT (JSON Web Tokens).
Guests can use the platform anonymously. Registered students receive a JWT that unlocks file uploads and response evaluation. Admins receive a JWT that unlocks knowledge base ingestion. 

### 8.6 Frontend
**Choice:** React + Vite + Tailwind CSS.
Provides a highly polished, glassmorphism UI. We utilize Tailwind for rapid utility styling and responsive design.

## 9. CI/CD, Testing, and Deployment Strategy

**CI/CD Pipeline:** We will use Git for version control.
- **Continuous Integration:** Automated API tests (`pytest`) covering endpoints and mock LLM calls.
- **Containerization:** The `backend/Dockerfile` encapsulates the FastAPI app. `docker-compose.yml` orchestrates the DB and App together.

## 10. Scalability and Performance
- **API Service:** Stateless; can run multiple replicas behind a load balancer. 
- **Model Service:** If one GPU saturates, add more GPU servers with Ollama and point the `.env` host variable to the load-balanced pool.

## 11. Alternatives Analysis (Key Decisions)

### a) **LLM Hosting:** 
- *Self-hosted vs Cloud API:* Self-hosting provides data control and zero per-query fees. We chose local **Ollama** but implemented the **Strategy Pattern** to ensure we aren't permanently locked into local execution.
### b) **Database:** 
- *Postgres vs Separate Vector DB:* We chose **PostgreSQL + pgvector** to consolidate infrastructure, reducing maintenance overhead while still achieving true vector similarity search for RAG.
### c) **Messaging:** 
- *Celery/Redis vs FastAPI BackgroundTasks:* We chose **FastAPI BackgroundTasks** to maintain architectural complexity in code without over-engineering the server infrastructure.
### d) **Frontend Framework:** 
- *React/Tailwind vs Plain HTML:* We chose **React + Tailwind CSS** to ensure the platform feels like a premium, modern enterprise application.

## 12. Timeline, Resources, Budget

### Milestones:
1. **Planning & Requirements (2 weeks):** Finalize architecture, strategy pattern design.  
2. **Backend Implementation (4 weeks):** FastAPI app, DB models, JWT Auth, RAG ingestion.  
3. **Frontend Implementation (3 weeks):** Build React UI and integrate with API.  
4. **Testing & QA (2 weeks):** Pytest execution, Dockerization, prompt engineering.  
5. **Deployment & Handoff (2 weeks):** Documentation, screenshots, assignment deliverables.

### Budget Ranges (approximate):
- **Medium:** ~$20,000. Purchase one dedicated GPU server (~$12k) plus SSD storage (~$1k). Cloud spend minimal due to open-source choices (Ollama, PostgreSQL).

## 13. Risk Analysis

- **Technical Complexity:** LLM behavior unpredictable (hallucinations). *Mitigation:* Strict system prompts and RAG context constraints.
- **Performance Overload:** Underestimated traffic could overload local LLM. *Mitigation:* Containerized backend allows horizontal scaling; Strategy pattern allows temporary fallback to cloud LLMs if needed.
- **Data Privacy:** *Mitigation:* Hybrid auth ensures sensitive routes are protected by JWT.

## 14. Conclusion

We have outlined a comprehensive design for an AI Platform. By adhering to best practices (Strategy Pattern, Container-First configuration, robust security) and selecting appropriate technologies (FastAPI, PostgreSQL + pgvector, React + Tailwind), the system will be highly maintainable and scalable. The design strikes the perfect balance between professional software engineering complexity and operational deliverability.
