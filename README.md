# FormAI — AI Form Builder

Full-stack AI-powered form builder. FastAPI backend + React/TypeScript/Vite frontend + Claude AI.

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt

# Optional: set your Anthropic key as env var
export ANTHROPIC_API_KEY=sk-ant-...

uvicorn main:app --reload --port 8005
# API at http://localhost:8005
# Docs at http://localhost:8005/docs
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# App at http://localhost:5173
```

## Features

- ✨ **AI Field Generation** — describe your form in plain English, Claude generates all fields instantly
- 🔧 **Drag-and-drop builder** — reorder fields by dragging, expand to edit label/type/options/validation
- 👁 **Live preview** — toggle to see exactly how the form looks to respondents
- 📬 **Submissions dashboard** — view, browse, and delete form responses
- 🏷 **9 field types** — text, email, phone, number, textarea, select, radio, checkbox, date
- 💾 **Save/Publish** — save drafts, toggle published state
- 📊 **Stats** — total forms, published, drafts, submissions count

## Using AI Generation

1. Go to **Form Builder**
2. Enter your Anthropic API key in the AI bar (saved to localStorage)
3. Type a prompt like _"Customer support ticket form"_ and click **✨ Generate**
4. Fields appear instantly — edit, reorder, or add more manually

## API Key
The Anthropic API key is passed client-side to the backend per request.
It is stored in `localStorage` for convenience — never committed or logged.

## Structure
```
ai-form-builder/
├── backend/
│   ├── main.py            ← FastAPI (forms CRUD, submissions, /ai/generate-fields)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── types/         ← TypeScript interfaces
    │   ├── api/           ← axios API calls
    │   ├── hooks/         ← useForms
    │   ├── components/    ← Sidebar, AIPromptBar, FieldCard,
    │   │                     FormPreview
    │   └── pages/         ← Dashboard, Builder, Submissions
    └── ...config files
```

## Stack
- **Backend**: FastAPI, httpx (Anthropic calls), uvicorn
- **Frontend**: React 18, TypeScript, Vite, Axios, CSS Modules
- **AI**: Anthropic Claude (claude-haiku-4-5) via REST API
