# Phase 4: Frontend UI Blueprint (Pages, Roles & Components)

This document maps out the comprehensive frontend architecture for the INTLEQ platform. It translates the backend features (JWT Auth, RBAC, RAG Ingestion, and Chat Evaluation) into specific pages, role-based routing, and distinct UI components, all wrapped in our unique minimalist aesthetic.

---

## 1. Role-Based Access & Routing Map (RBAC)

The React application will use `react-router-dom` combined with a global `AuthContext` to strictly enforce the roles defined in the backend (`guest`, `student`, `admin`).

*   **Guest (Unauthenticated)**
    *   `GET /auth` → The unified Login/Registration Portal.
    *   *Redirection:* Any attempt to access `/chat` or `/admin` routes to `/auth`.
*   **Student (Authenticated JWT)**
    *   `GET /` (or `/chat`) → The Core Conversational Canvas.
    *   *Permissions:* Can send queries, upload context documents, and rate responses.
*   **Admin (Privileged JWT)**
    *   `GET /admin` → The Knowledge Base Management Dashboard.
    *   *Permissions:* Can trigger the RAG Ingestion pipeline (`POST /api/admin/ingest-faq`) to update the Vector Database.

---

## 2. Page Architecture & Design

### A. The Authentication Page (`/auth`)
*   **Layout:** A stark, minimalist centered layout. A single, softly blurred card (`backdrop-blur-xl`, `border-zinc-800`) sits in the middle of a deep, dark mesh gradient.
*   **Components:**
    *   **Tab Switcher:** Clean underline-animated tabs to switch between `Login` and `Register`.
    *   **Form Inputs:** Floating labels, ultra-thin borders. The border glows with our primary accent color on focus.
    *   **Submit Button:** Solid accent color, transforming into a minimalist spinning loader during the API call.

### B. The Core Chat Interface (`/` for Students)
*   **Layout:** A fluid 2-column structure (Collapsible Left Sidebar + Massive Central Canvas).
*   **Sidebar Components:**
    *   `UserProfileNode`: Displays the student's email and role. Includes a "Logout" button.
    *   `SessionHistoryList`: Clean text links to previous interactions (prepared for Phase 5 expansion).
    *   `ThemeToggle`: Minimalist Sun/Moon icon switch.
*   **Main Canvas Components:**
    *   `ZeroStateGrid`: A centered 2x2 grid of common University questions (e.g., "Check Fees", "Hostel Rules").
    *   `ConversationStream`: The vertical list of interactions. Features stark typography, no bulky bubbles, and crisp user/system avatars.
    *   `EvaluationWidget`: Rendered uniquely under every System response. Three minimalist icon buttons (👍 Good, ➖ Avg, 👎 Poor). Clicking fires the `/api/eval/rate` endpoint and instantly disables the widget to prevent spam.
    *   `FloatingInputAnchor`: The fixed bottom prompt box. Includes the text area, a "Send" icon, and the "Attach Document" paperclip.

### C. The Admin Dashboard (`/admin` for Admins)
*   **Layout:** A dashboard grid focusing on system telemetry rather than chat.
*   **Components:**
    *   `AdminSidebar`: Navigation dedicated to system health and database management.
    *   `KnowledgeIngestionPanel`: A dedicated zone to upload the master `University FAQ` files.
    *   `IngestActionTrigger`: A primary button that hits the `/api/admin/ingest-faq` endpoint, triggering the `nomic-embed-text` vectorization pipeline. Displays a live progress toast.

---

## 3. Global UI Components & UX Patterns

### The Context Sieve Visualizer (Document Uploads)
When a student clicks the paperclip to upload a `.txt` or `.md` file, a tiny `ContextPill` appears directly above the input box.
*   **UX:** It shows the filename and a live calculation of the character limit (e.g., `1,200 / 6,000 chars used`). 
*   **Error State:** If the upload exceeds the backend limit, the pill turns red and shakes, warning the user before the request even fails.

### Dynamic Loading States (Task 7 Compliance)
*   **LLM Generation:** When a query is sent, the `FloatingInputAnchor` locks (becomes read-only) and a subtle, pulsing accent line travels across the top edge of the input box. A skeleton text loader appears in the `ConversationStream` until the backend resolves.

### The System Toast Manager
*   **UX:** Clean, slide-in notifications from the top-right of the viewport.
*   **Usage:** Used for Authentication success, Evaluation submission confirmations, and gracefully catching backend 500 errors or disconnection timeouts (Task 7 Compliance).

---

## 4. Implementation Phasing (Module Breakdown)

*   **Module 4.1:** Scaffold Vite + React + Tailwind global theme matrix.
*   **Module 4.2:** Build the `AuthContext` and Axios Interceptors for JWT handling.
*   **Module 4.3:** Develop the `/auth` Page and Role-Based Route Protection (`react-router-dom`).
*   **Module 4.4:** Build the Base Layout (Sidebar + Main Canvas containers).
*   **Module 4.5:** Implement the `ConversationStream`, `ZeroStateGrid`, and `EvaluationWidget`.
*   **Module 4.6:** Build the `FloatingInputAnchor` and the Document Context Sieve functionality.
*   **Module 4.7:** Build the specialized `/admin` Dashboard for RAG ingestion.
