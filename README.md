# BriefReady

**From vague client requests to clear, evidence-based project briefs.**

BriefReady is an AI-assisted web application that transforms informal client requests into structured, editable project briefs. It helps freelancers and small development teams distinguish explicitly stated requirements from ambiguous wording and missing decisions before starting a project.

**Live Demo:** https://brief-ready-gilt.vercel.app/  
**Backend API:** https://briefready-backend-oregon.onrender.com/  
**GitHub Repository:** https://github.com/2004thomas/BriefReady

## The Problem

Client instructions often arrive through chats or emails in an informal and incomplete form. Important details such as deliverables, design expectations, deadlines, content responsibilities and acceptance criteria may be unclear or missing.

Starting development based on assumptions can lead to misunderstandings, scope changes and rework.

BriefReady helps organize the available information and identify what still needs clarification.

## Key Features

- **AI-powered request analysis:** Analyze a pasted client request.
- **Three-state classification:** Categorize requirements as Confirmed, Unclear or Missing.
- **Evidence-based extraction:** Retain supporting phrases from the original request.
- **Ambiguity detection:** Highlight vague wording and unresolved decisions.
- **Editable project brief:** Review and modify the generated brief.
- **Deliverables checklist:** Track the proposed project deliverables.
- **Client clarification questions:** Generate prioritized questions to resolve missing information.
- **PDF export:** Export a formatted project brief for sharing.
- **Responsive interface:** Supports desktop, tablet and mobile layouts.
- **API error handling and request throttling:** Handle service failures and limit analysis requests.

## How It Works

1. Paste a client request into the application.
2. Submit it for AI-powered analysis.
3. Review the extracted requirements and their classifications.
4. Identify vague statements and missing decisions.
5. Review and edit the generated project brief.
6. Update the deliverables checklist.
7. Export the brief as a PDF.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Bootstrap, Custom CSS |
| Backend | Python, Django, Django REST Framework |
| AI Integration | Google Gemini API |
| API Communication | REST, JSON, Axios |
| Validation | Python validation logic, structured JSON output |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## Architecture

```mermaid
flowchart TD
    A[User] --> B[React + Vite Frontend]
    B -->|HTTPS JSON Request| C[Django REST API]
    C --> D[Input Validation]
    D --> E[Python Analysis Service]
    E --> F[Google Gemini API]
    F --> E
    E --> G[Structured Output Validation]
    G --> C
    C -->|JSON Response| B
    B --> H[Editable Brief and Checklist]
    H --> I[PDF Export]
```

## API Endpoint

### Analyze Project Request

`POST /api/analyze/`

Accepts a project request as JSON and returns a structured analysis.

Example request:

```json
{
  "request_text": "Build a business website with a homepage and contact page."
}
```

### Health Check

`GET /api/health/`

Checks whether the backend API is running.

## Running Locally

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/2004thomas/BriefReady.git
cd BriefReady
```

### 2. Set up the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a local `.env` file with the required Django and Gemini environment variables. Refer to `.env.example` if available. Never commit API keys or secret values.

Run the backend:

```bash
python manage.py runserver
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend API base URL in `.env.local`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

Start the development server:

```bash
npm run dev
```

## Testing and Deployment

The project has undergone local Python compilation and Django system checks, a frontend production build, and a mocked backend throttle integration test.

The deployed application has also been manually tested for:
- Successful AI-powered analysis.
- Editing generated text.
- Updating checklist items.
- PDF export.

The backend is deployed on Render and the frontend on Vercel.

## Current Limitations

- Analysis depends on an external Gemini API service and its availability and quotas.
- The current workflow handles one pasted request at a time.
- Generated briefs require human review and are not automatically approved by clients.
- The current request throttle is process-local and is not a distributed rate limiter.
- Persistent user accounts, saved briefs and collaboration are not part of the current MVP.

## Future Improvements

- Project-specific brief templates.
- Client clarification and approval workflow.
- Scope-change detection between original and revised requests.
- Saved briefs and user accounts.
- Additional export formats and language support.

## Responsible Use

BriefReady is a decision-support tool. AI-generated content is a draft, not a substitute for client discussion or professional judgment. Users should verify extracted requirements and confirm project scope, deadlines and acceptance criteria with their clients.

## Developer

**Thomas Philip**  
Individual Developer | CodeAstra India 2026  
B.Tech Computer Science and Engineering, College of Engineering Adoor

- GitHub: https://github.com/2004thomas

---

*Built as an individual project for CodeAstra India 2026.*
