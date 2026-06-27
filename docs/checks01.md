I actually like this approach much better.

Most students start coding immediately. The ones who build the best systems spend a few days making architectural decisions first. Those decisions determine whether the project becomes a clean, scalable system or a collection of features held together with duct tape.

Since you also want **all bonus marks**, I wouldn't treat them as "extensions." I'd architect the system so those features naturally fit into the design from Day 1.

---

# Before writing any code, we need to answer one question

## Is this just an assignment?

or

## Is this something you want to put into your portfolio?

Because those lead to two different architectures.

### Assignment Architecture

* Simpler
* Faster
* Less code
* Easier to explain
* Enough for full marks

### Portfolio Architecture

* Professional
* Modular
* Easily extendable
* Production-like
* Looks impressive during interviews

Considering your previous projects (League Management System, AI documentation engine, etc.), I think we should build something that sits between these two:

> **Simple enough to finish comfortably.**
>
> **Professional enough that it resembles an industry AI application.**

That gives you full marks *and* a portfolio project.

---

# First Discussion: Overall Architecture

The first decision is always:

```
Frontend
      │
 REST API
      │
Backend
      │
LLM Service
      │
Storage
```

Notice something.

The LLM should **not** be your backend.

The backend should own the application.

The LLM is simply another service.

Think of it like this.

```
Browser

↓

Backend

↓

OpenAI
Ollama
Gemini
Claude
DeepSeek

↓

Return answer
```

That separation is industry standard.

---

# Second Discussion: One Repository or Two?

There are three choices.

---

## Option 1

One repository

```
project/

frontend/

backend/

README.md
```

Pros

* Easy
* One Git repository
* Easier submission

Cons

* Slightly less modular

---

## Option 2

Separate repositories

```
chatbot-frontend

chatbot-backend
```

Pros

* Production style

Cons

* More deployment work
* Two repositories
* More documentation

---

## Option 3 (My recommendation)

Monorepo

```
University-AI-Assistant/

frontend/

backend/

docs/

docker/

README.md
```

This is what many companies now use.

Google

Uber

Microsoft

Vercel

Turborepo

NX

All use monorepos for many projects.

For a university assignment,

**Monorepo wins.**

---

# Third Discussion: Backend

This is where many students make mistakes.

The backend should **NOT** simply call the LLM.

Instead it should become the application's brain.

Example

```
Request

↓

Authentication

↓

Rate Limiting

↓

Validation

↓

Prompt Builder

↓

LLM

↓

Evaluation

↓

Logging

↓

Response
```

Now the backend becomes intelligent.

---

# Fourth Discussion: Which Backend Framework?

Let's compare.

| Framework | Pros                       | Cons                          |
| --------- | -------------------------- | ----------------------------- |
| Flask     | Very simple                | Too basic for growing project |
| FastAPI   | Fast, typed, async, modern | Slight learning curve         |
| Django    | Powerful                   | Heavy                         |

I would choose

> **FastAPI**

Reasons

* async
* automatic Swagger docs
* Pydantic validation
* OpenAPI generation
* easy Dockerization
* modern architecture

Exactly what many AI startups use.

---

# Fifth Discussion: Frontend

Choices

### Plain HTML

Simple.

Looks outdated.

---

### Bootstrap

Quick.

Not modern enough.

---

### React

Professional.

Component based.

Easy state management.

---

### Vue

Cleaner.

Smaller ecosystem.

---

Considering your experience,

I'd choose

**React + Vite**

because

* Fast
* Modern
* Easy deployment
* Easy API integration

---

# Sixth Discussion: Which LLM?

This is actually one of the biggest decisions.

---

## OpenAI

Excellent quality.

Costs money.

---

## Gemini

Good.

Generous free tier.

---

## Ollama

Runs locally.

Free.

No Internet required.

---

## DeepSeek

Cheap.

Good coding.

---

For university.

I'd actually abstract the LLM.

Meaning

```
LLM Service

↓

Gemini

or

OpenAI

or

Ollama

```

Your backend should not know which model it's talking to.

Create one interface.

```
generate_response()

```

Inside

```
Gemini

OpenAI

Ollama

```

can all implement it.

This is called

> **Strategy Pattern**

Very common in software engineering.

---

# Seventh Discussion: Database

Now it gets interesting.

Do we even need one?

Technically

No.

Practically

Yes.

---

What needs storing?

Conversation history

User feedback

Logs

Documents

Sessions

Evaluation

Uploaded files

---

SQLite could work.

But...

I prefer PostgreSQL.

Because

```
Easy

Powerful

Industry standard

Docker friendly
```

---

# Eighth Discussion: Redis

Should we use Redis?

This is where many over-engineer.

Redis helps with

Caching

Rate limiting

Sessions

Queues

Conversation cache

---

For this project

Redis is

**Optional**

I'd only include Redis if we implement

* caching
* rate limiting
* background workers

Otherwise

don't complicate it.

---

# Ninth Discussion: Authentication

Bonus marks mention authentication.

Many students make

```
username

password
```

Hardcoded.

Instead

I'd make

JWT authentication.

Flow

```
Login

↓

JWT issued

↓

Stored in browser

↓

Sent with requests

↓

Backend verifies

```

Even if only one user exists,

it demonstrates industry practice.

---

# Tenth Discussion: RAG

The assignment says

Store university FAQ.

Most students

```
Read file

Append prompt
```

That isn't true Retrieval-Augmented Generation.

Instead

```
FAQ

↓

Chunk

↓

Embeddings

↓

Vector Search

↓

Top Matches

↓

Prompt

↓

LLM
```

Even if the FAQ has only

30 questions.

I'd still build the pipeline correctly.

---

# Eleventh Discussion: File Upload

This is another architectural decision.

Instead of

```
Upload

↓

LLM
```

Make it

```
Upload

↓

Validation

↓

Parser

↓

Chunking

↓

Retrieval

↓

Prompt

↓

LLM
```

Later

PDF support

DOCX support

Markdown

TXT

all become easy.

---

# Twelfth Discussion: Docker

Instead of Dockerizing later...

Design for Docker now.

Meaning

Backend never depends on

```
C:\Users\
```

or

```
Desktop
```

Everything uses

```
environment variables

volumes

configs
```

---

# Thirteenth Discussion: Folder Structure

I dislike giant projects like

```
routes.py

utils.py

models.py

services.py

```

Instead I'd make feature-based modules.

Something like:

```
backend/
│
├── app/
│   ├── api/
│   ├── auth/
│   ├── chat/
│   ├── rag/
│   ├── upload/
│   ├── feedback/
│   ├── llm/
│   ├── database/
│   ├── core/
│   ├── models/
│   ├── schemas/
│   └── services/
│
├── tests/
├── Dockerfile
├── requirements.txt
└── .env
```

Each feature owns its logic.

---

# Fourteenth Discussion: Security

This is where students usually lose easy marks.

We should think about:

* Environment variables for API keys (never commit secrets to Git).
* Input validation for every request.
* File type validation for uploads (`.txt` and `.md` only if that's the requirement).
* File size limits to prevent abuse.
* Prompt injection awareness for uploaded documents.
* CORS configuration instead of allowing every origin.
* Request logging that avoids storing sensitive data.
* Authentication for protected endpoints.
* Rate limiting to reduce abuse (Redis can help here, but isn't mandatory).

These are straightforward to implement and demonstrate good engineering practice.

---

# Fifteenth Discussion: Observability

One thing that separates classroom projects from professional ones is observability.

Rather than relying on `print()` statements, plan for structured logging and error tracking:

* Request logs (who called which endpoint and when).
* Error logs with stack traces for debugging.
* Performance metrics such as LLM response time.
* Health check endpoint (for example, `/health`) so you can verify the backend is running.
* Basic monitoring of API latency and failures.

Even a lightweight implementation makes the project feel much more production-ready.

---

## What I would build

If this were my university submission, I'd aim for this stack:

| Layer          | Choice                                   | Why                                                      |
| -------------- | ---------------------------------------- | -------------------------------------------------------- |
| Frontend       | React + Vite                             | Modern, fast, component-based                            |
| Backend        | FastAPI                                  | Excellent for AI APIs, async support, automatic API docs |
| Database       | PostgreSQL                               | Reliable and widely used in industry                     |
| Authentication | JWT                                      | Demonstrates secure API design                           |
| LLM            | Provider abstraction (Gemini initially)  | Easy to swap to OpenAI or Ollama later                   |
| RAG            | Chunking + embeddings + vector retrieval | Correct architecture rather than simple prompt stuffing  |
| File Upload    | TXT and Markdown parser with validation  | Meets requirements and is easy to extend                 |
| Feedback       | Stored in PostgreSQL                     | Better than plain files and easier to analyze            |
| Docker         | Backend containerized from the beginning | Simplifies deployment and grading                        |
| Repository     | Single monorepo                          | Easier management and submission                         |
| Logging        | Structured logging                       | Better debugging and observability                       |
| Configuration  | `.env` with environment variables        | Keeps secrets out of source control                      |

---

I think we should spend the next part of our discussion on what is arguably the most important design decision in the whole project:

> **The backend architecture itself**—how to structure the services, APIs, request flow, dependency injection, business logic, and module boundaries so the project resembles a real AI product rather than just a chatbot calling an LLM. That foundation will make every bonus feature (RAG, authentication, file uploads, Docker, and evaluation) fit naturally instead of feeling bolted on.
