from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Optional
from datetime import datetime
import uuid, httpx, os, json

app = FastAPI(title="AI Form Builder API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ── In-memory DB ──────────────────────────────────────────────────────────────
forms_db:       dict = {}
submissions_db: dict = {}   # form_id -> list of submissions

# ── Schemas ───────────────────────────────────────────────────────────────────
class FieldOption(BaseModel):
    label: str
    value: str

class FormField(BaseModel):
    id:          str
    type:        str   # text | email | number | textarea | select | radio | checkbox | date | phone
    label:       str
    placeholder: Optional[str] = ""
    required:    bool = False
    options:     Optional[list[FieldOption]] = None
    helpText:    Optional[str] = ""

class FormCreate(BaseModel):
    title:       str
    description: Optional[str] = ""
    fields:      list[FormField] = []

class FormUpdate(BaseModel):
    title:       Optional[str] = None
    description: Optional[str] = None
    fields:      Optional[list[FormField]] = None
    published:   Optional[bool] = None

class AIGenerateRequest(BaseModel):
    prompt: str
    api_key: Optional[str] = None   # passed from frontend

class SubmissionCreate(BaseModel):
    data: dict[str, Any]

# ── Form routes ───────────────────────────────────────────────────────────────
@app.get("/forms")
def list_forms():
    result = []
    for f in forms_db.values():
        result.append({
            **f,
            "submission_count": len(submissions_db.get(f["id"], [])),
        })
    return sorted(result, key=lambda x: x["created_at"], reverse=True)

@app.post("/forms", status_code=201)
def create_form(body: FormCreate):
    form = {
        "id":          str(uuid.uuid4()),
        "title":       body.title,
        "description": body.description,
        "fields":      [f.dict() for f in body.fields],
        "published":   False,
        "created_at":  datetime.utcnow().isoformat(),
        "updated_at":  datetime.utcnow().isoformat(),
    }
    forms_db[form["id"]] = form
    submissions_db[form["id"]] = []
    return form

@app.get("/forms/{form_id}")
def get_form(form_id: str):
    f = forms_db.get(form_id)
    if not f: raise HTTPException(404, "Form not found")
    return {**f, "submission_count": len(submissions_db.get(form_id, []))}

@app.patch("/forms/{form_id}")
def update_form(form_id: str, body: FormUpdate):
    f = forms_db.get(form_id)
    if not f: raise HTTPException(404, "Form not found")
    if body.title       is not None: f["title"]       = body.title
    if body.description is not None: f["description"] = body.description
    if body.fields      is not None: f["fields"]      = [field.dict() for field in body.fields]
    if body.published   is not None: f["published"]   = body.published
    f["updated_at"] = datetime.utcnow().isoformat()
    return f

@app.delete("/forms/{form_id}", status_code=204)
def delete_form(form_id: str):
    if form_id not in forms_db: raise HTTPException(404, "Form not found")
    del forms_db[form_id]
    submissions_db.pop(form_id, None)

# ── Submission routes ─────────────────────────────────────────────────────────
@app.post("/forms/{form_id}/submissions", status_code=201)
def submit_form(form_id: str, body: SubmissionCreate):
    if form_id not in forms_db: raise HTTPException(404, "Form not found")
    sub = {
        "id":         str(uuid.uuid4()),
        "form_id":    form_id,
        "data":       body.data,
        "submitted_at": datetime.utcnow().isoformat(),
    }
    submissions_db.setdefault(form_id, []).append(sub)
    return sub

@app.get("/forms/{form_id}/submissions")
def get_submissions(form_id: str):
    if form_id not in forms_db: raise HTTPException(404, "Form not found")
    return sorted(submissions_db.get(form_id, []), key=lambda x: x["submitted_at"], reverse=True)

@app.delete("/forms/{form_id}/submissions/{sub_id}", status_code=204)
def delete_submission(form_id: str, sub_id: str):
    subs = submissions_db.get(form_id, [])
    original = len(subs)
    submissions_db[form_id] = [s for s in subs if s["id"] != sub_id]
    if len(submissions_db[form_id]) == original:
        raise HTTPException(404, "Submission not found")

# ── AI generation ─────────────────────────────────────────────────────────────
@app.post("/ai/generate-fields")
async def generate_fields(body: AIGenerateRequest):
    api_key = body.api_key or os.environ.get("ANTHROPIC_API_KEY", "")
    if not api_key:
        raise HTTPException(400, "Anthropic API key required. Pass api_key in request or set ANTHROPIC_API_KEY env var.")

    system_prompt = """You are a form builder assistant. Given a description, return ONLY a valid JSON array of form fields.
Each field must have: id (unique string), type (one of: text, email, number, textarea, select, radio, checkbox, date, phone),
label (string), placeholder (string), required (boolean), helpText (string).
For select/radio fields, include options: [{label, value}].
Return ONLY the JSON array, no explanation, no markdown."""

    user_prompt = f"Generate form fields for: {body.prompt}"

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": api_key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": "claude-haiku-4-5-20251001",
                "max_tokens": 2000,
                "system": system_prompt,
                "messages": [{"role": "user", "content": user_prompt}],
            },
        )

    if resp.status_code != 200:
        raise HTTPException(502, f"Anthropic API error: {resp.text}")

    text = resp.json()["content"][0]["text"].strip()

    # Strip any accidental markdown fences
    if text.startswith("```"):
        text = "\n".join(text.split("\n")[1:])
    if text.endswith("```"):
        text = "\n".join(text.split("\n")[:-1])

    try:
        fields = json.loads(text.strip())
    except json.JSONDecodeError:
        raise HTTPException(502, "AI returned invalid JSON. Try rephrasing your prompt.")

    # Ensure all fields have required keys and unique ids
    for i, field in enumerate(fields):
        if "id" not in field or not field["id"]:
            field["id"] = f"field_{uuid.uuid4().hex[:8]}"
        if "placeholder" not in field: field["placeholder"] = ""
        if "helpText"    not in field: field["helpText"]    = ""
        if "required"    not in field: field["required"]    = False
        if "options"     not in field: field["options"]     = None

    return {"fields": fields}

# ── Stats ─────────────────────────────────────────────────────────────────────
@app.get("/stats")
def get_stats():
    total_forms = len(forms_db)
    published   = sum(1 for f in forms_db.values() if f.get("published"))
    total_subs  = sum(len(v) for v in submissions_db.values())
    return {
        "total_forms":       total_forms,
        "published_forms":   published,
        "draft_forms":       total_forms - published,
        "total_submissions": total_subs,
    }

@app.get("/")
def root():
    return {"message": "AI Form Builder API running", "docs": "/docs"}
