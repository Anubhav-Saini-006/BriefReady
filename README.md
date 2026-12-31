# BriefReady

**Turn vague project requests into clear, evidence-backed, editable project briefs.**

Built for **Team Dr. Doom** (Solo Developer: Anubhav Saini) for the BriefReady hackathon challenge.

---

## 1. What BriefReady Does
BriefReady is a browser-based, AI-assisted project brief review tool. Freelancers and small development teams paste an informal client request (from chat or email) and receive a structured review that separates:

- **Confirmed Requirements** — explicitly stated facts backed by exact verbatim quotes from the original request.
- **Unclear Wording & Conflicts** — vague expressions (like *"modern"*, *"simple"*, *"ASAP"*) or contradicting statements with explanations and clarification questions.
- **Missing Decisions** — important project-relevant questions omitted from the request (without inventing answers).
- **Deliverables Checklist** — actionable checklist separating `Confirmed` deliverables from `To be confirmed` items, with inline editing, status toggling, completion checkboxes, and add/remove controls.
- **Prioritised Client Questions** — concise `High` and `Medium` priority questions ready to edit and copy individually or all at once.
- **Editable Project Brief** — structured draft brief kept separate from the immutable AI findings, with one-click plain-text copy.

## 2. The Problem It Solves
Client requests sent over chat or email often state a high-level goal (*"Build a modern website quickly"*) while leaving out page counts, features, content responsibilities, deadlines, and acceptance criteria. Guessing those details silently leads to scope creep, rework, and mismatched expectations. BriefReady ensures assumptions are never presented as confirmed facts.

## 3. Main Features (V1)
- Project request input with character counter (10–10,000 characters), validation, and sample requests.
- Side-by-side **Original Client Request** reference with hover/click evidence phrase highlighting.
- Strict three-state classification (`Confirmed`, `Unclear` / `Conflict`, `Missing`).
- Backend evidence verification that checks every Confirmed and Unclear quote against the original wording and strips/downgrades unverified claims.
- Editable Deliverables Checklist, editable Client Questions, and editable Project Brief draft.
- Plain-text copy actions (`Copy Entire Brief`, `Copy All Questions`, and per-question `Copy`) with visual feedback.
- Safe handling of missing/invalid API keys, rate limits, malformed JSON, and network interruptions without losing user input.

## 4. Technology Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide icons
- **Backend:** Python 3.12, FastAPI, Pydantic v2, Uvicorn
- **AI Provider:** Groq API (`groq` Python SDK, configurable via `GROQ_MODEL`)
- **Testing:** Pytest + FastAPI TestClient

## 5. Architecture & Workflow
```text
[React + Tailwind UI]
        │  POST /api/analyze { project_request }
        ▼
[FastAPI Backend]
   1. Validate request length & whitespace
   2. Construct evidence-strict prompt
   3. Call Groq Chat Completions (JSON mode, temperature 0.1)
   4. Parse JSON & verify every evidence quote against original text
   5. Return validated AnalyzeResponse JSON
        │
        ▼
[Results & Editable Brief Screen]
   - Original Request Panel (immutable)
   - Confirmed / Unclear / Missing Findings (immutable)
   - Editable Checklist, Questions & Brief Draft + Copy
```

### API Endpoints
- `GET /api/health` — Returns `{ "status": "ok", "groq_configured": bool, "model": string }`.
- `POST /api/analyze` — Accepts `{ "project_request": string }` and returns validated structured analysis JSON.

## 6. Setup on Windows (PowerShell)

### Step 1: Configure the Groq API Key
1. Sign in at [console.groq.com](https://console.groq.com/) and create an API key under **API Keys**.
2. Copy `backend\.env.example` to `backend\.env`:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
3. Open `backend\.env` and paste your real key:
   ```env
   GROQ_API_KEY=gsk_your_actual_key_here
   GROQ_MODEL=llama-3.3-70b-versatile
   ```
   *(Never commit `backend/.env`—it is ignored in `.gitignore`.)*

### Step 2: Run the Backend (FastAPI)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
# If setting up on a fresh machine:
# python -m venv .venv
# .\.venv\Scripts\python.exe -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Verify backend health at `http://localhost:8000/api/health`.

### Step 3: Run the Frontend (React + Vite)
Open a second PowerShell terminal from the project root:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:8000`.

## 7. Running Tests
Run backend unit and API tests from `backend/`:
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```
Build the frontend production bundle from `frontend/`:
```powershell
cd frontend
npm run build
```

## 8. Deployment (Render + Vercel)

### Backend on Render (`backend/`)
This repo includes [render.yaml](render.yaml) and `backend/.python-version`.
1. Create a new **Web Service** (or **Blueprint**) on Render connected to this GitHub repo.
2. Settings (if configuring manually):
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/api/health`
3. Environment Variables on Render:
   - `GROQ_API_KEY` = your Groq API key
   - `GROQ_MODEL` = `llama-3.3-70b-versatile`
   - `CORS_ORIGINS` = your Vercel URL (e.g. `https://brief-ready.vercel.app`)
   - `CORS_ORIGIN_REGEX` = `https://.*\.vercel\.app` *(allows Vercel preview deployments too)*

### Frontend on Vercel (`frontend/`)
This repo includes `frontend/vercel.json`.
1. Import this GitHub repo on Vercel.
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
3. Add Environment Variable on Vercel:
   - `VITE_API_BASE_URL` = your Render service URL (e.g. `https://briefready-api.onrender.com`, no trailing slash).
4. Deploy. *(Tip: On Render's free tier, the frontend pings `/api/health` on load to wake the backend.)*

## 9. Privacy, Security & Responsible Design
- `GROQ_API_KEY` lives strictly on the backend and is never exposed in frontend code or Git.
- Submitted project requests are not permanently stored in a database in V1.
- Only the user's request text is sent to Groq for analysis.
- Backend validation verifies exact substring evidence so unverified statements cannot appear as Confirmed requirements.
- The UI explicitly reminds users that AI-generated briefs require human review.

## 10. Known Limitations (V1)
- Supports single pasted text requests only (no PDF/DOCX file upload in V1).
- No database or saved brief history (refreshing the page clears the current session).
- Export is plain-text clipboard copy (no downloadable PDF export in V1).
- Analysis quality depends on the configured Groq model's instruction-following capability, mitigated by backend evidence validation.

## 11. Future Scope
- Upload PDF and DOCX project requests.
- Downloadable PDF brief export.
- Optional saved brief history and project templates.
- Multi-language request analysis.

## 12. AI & External Service Disclosures
- **External AI Service:** Groq API (`GROQ_MODEL`, default `llama-3.3-70b-versatile`) is used for structured requirement extraction and brief drafting.
- **Development Assistance:** Built using Google Antigravity AI coding assistant during the hackathon build window.
