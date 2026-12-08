# BriefReady

**From vague client requests to clear, evidence-based project briefs.**

BriefReady is an AI-assisted web application that helps freelancers and small teams turn informal client requests into structured, editable project briefs. It distinguishes explicitly stated requirements from ambiguous wording and missing decisions, helping users clarify project scope before development begins.

<p align="center">
  <a href="https://brief-ready-gilt.vercel.app/">Live Application</a> ·
  <a href="https://briefready-backend-oregon.onrender.com/api/health/">Backend Health</a> ·
  <a href="https://github.com/2004thomas/BriefReady">Source Code</a>
</p>

## The Problem

Client requests often arrive through chats or emails in an informal or incomplete form. Important details such as features, deliverables, deadlines and expectations may be vague or missing.

Starting development based on assumptions can lead to misunderstandings, scope creep and rework.

BriefReady helps make these uncertainties visible before work begins.

## Features

- **AI-assisted request analysis:** Analyze a pasted client request using Google Gemini.
- **Requirement classification:** Organize information into Confirmed, Unclear and Missing categories.
- **Evidence-oriented analysis:** Associate confirmed and unclear requirements with supporting phrases from the original request.
- **Ambiguity detection:** Highlight vague wording and unresolved decisions.
- **Editable project brief:** Review and modify generated brief sections.
- **Proposed deliverables:** Display optional AI-generated suggestions separately from confirmed scope and label them as not approved.
- **Deliverables checklist:** Manually track deliverable items.
- **Client clarification questions:** Generate prioritized questions to resolve uncertainty.
- **Copy and PDF export:** Copy relevant content and export a printable project brief using the browser's print / Save as PDF workflow.
- **New analysis:** Reset the workflow and analyze another request.

## How It Works

1. Paste an informal client request.
2. Submit it for analysis.
3. Review the Confirmed, Unclear and Missing information.
4. Examine evidence and identify ambiguous wording.
5. Edit the generated project brief.
6. Review proposed deliverables and update the checklist.
7. Use the clarification questions to follow up with the client.
8. Export the reviewed brief as a PDF.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, JavaScript |
| Styling | Bootstrap 5, Custom CSS |
| HTTP communication | Axios, REST, JSON |
| Backend | Python, Django 5.2, Django REST Framework |
| AI integration | Google Gemini via `google-genai` |
| Validation | Python-side structured-output and evidence validation |
| Deployment | Vercel (frontend), Render (backend) |

## Architecture

```mermaid
flowchart TD
    A[User] --> B[React + Vite Frontend]
    B -->|HTTP JSON Request| C[Django REST API]
    C --> D[Request Validation]
    D --> E[Gemini Analysis Service]
    E --> F[Google Gemini API]
    F --> E
    E --> G[Structured Output and Evidence Validation]
    G --> C
    C -->|JSON Response| B
    B --> H[Editable Project Brief]
    H --> I[Checklist and Clarification Questions]
    H --> J[Browser PDF Export]
```

The frontend communicates with the Django REST API. The backend validates incoming requests, calls the Gemini service, checks the returned structure and evidence, and sends the analysis back to the frontend.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health/` | Checks backend availability |
| `POST` | `/api/analyze/` | Analyzes a client request and returns structured results |

The analysis endpoint accepts a JSON request containing `request_text`.

Example:

```json
{
  "request_text": "Build a business website with a homepage and contact page."
}
```

Request validation enforces a non-empty request between 20 and 12,000 characters. The backend also applies a process-local sliding-window throttle of 10 accepted analysis requests per 60 seconds per running process.

## Running Locally

### Prerequisites

- Python
- Node.js and npm
- Git
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/2004thomas/BriefReady.git
cd BriefReady
```

### 2. Configure the backend

```bash
cd backend
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend environment variables in a local `.env` file:

```env
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost
CORS_ALLOWED_ORIGINS=http://localhost:5173
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=your-configured-gemini-model
```

Run the backend:

```bash
python manage.py runserver
```

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

Start the frontend:

```bash
npm run dev
```

Open the local Vite URL shown in the terminal.

**Important:** Keep API keys and secret values in local environment files or deployment environment settings. Never commit them to the repository.

## Testing and Verification

The deployed MVP was manually exercised through an end-to-end workflow:

- Submitted a client request for a pastry-shop application.
- Reviewed the structured requirement analysis.
- Edited generated project brief fields.
- Manually interacted with the deliverables checklist.
- Reviewed optional suggestions in the separate Not Approved section.
- Exported the resulting project brief as a PDF.

The exported document and application screenshots are included in the CodeAstra India 2026 Round 2 project report.

This is a manual functional verification of one scenario, not a formal AI accuracy benchmark or comprehensive user study.

## Deployment

| Component | URL |
|---|---|
| Frontend | https://brief-ready-gilt.vercel.app/ |
| Backend | https://briefready-backend-oregon.onrender.com/ |
| Backend health | https://briefready-backend-oregon.onrender.com/api/health/ |

## Current Limitations

- Handles one pasted client request at a time.
- No direct email, messaging or project-management integrations.
- No user accounts, saved analysis history or persistent project briefs in the main workflow.
- Generated content requires human review and client confirmation.
- PDF generation uses the browser's print / Save as PDF workflow rather than a server-side document-generation service.
- Rate limiting is process-local, not distributed.
- No formal AI extraction accuracy benchmark is claimed.

## Future Improvements

- Project-specific templates for different project categories.
- Client clarification and approval workflows.
- Scope-change detection between revised requests and approved briefs.
- Secure saving and retrieval of previous analyses.
- Additional document export formats.
- Accessibility and broader reliability testing.
- Distributed rate limiting and operational monitoring.

## Responsible Use

BriefReady is a decision-support tool. AI-generated content is a draft, not an agreed project scope. Users should verify extracted requirements, resolve outstanding questions and confirm deliverables, deadlines and acceptance criteria with their clients.

## Developer

**Thomas Philip**  
Individual Developer · CodeAstra India 2026  
B.Tech, Computer Science and Engineering  
College of Engineering, Adoor

- GitHub: https://github.com/2004thomas

---

*Developed as an individual project for CodeAstra India 2026.*
