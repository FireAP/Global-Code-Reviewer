import os
import google.generativeai as genai
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse

from fastapi.middleware.cors import CORSMiddleware

# Configure Gemini
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
model = genai.GenerativeModel("gemini-2.5-flash")

app = FastAPI(title="Gemini Code Review Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow everything for local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Welcome to the Gemini Code Review Assistant!"}

@app.post("/review")
async def review_code(file: UploadFile = File(...)):
    # Read uploaded code
    code = (await file.read()).decode("utf-8")

    prompt = f"""
You are a senior software reviewer. Analyze the following code and provide a structured, well-formatted review in **Markdown**.

Your response MUST use this exact section layout:
## 🧩 Summary
(One short paragraph overview)

## 🧠 Scores
- Readability: (0–100)
- Maintainability: (0–100)
- Security: (0–100)
- Performance: (0–100)

## ✅ Strengths
(Bullet points)

## ⚠️ Weaknesses / Potential Bugs
(Bullet points)

## 💡 Suggestions
(Concrete improvements or best-practice tips)

Code to review:
{code}
"""

    try:
        response = model.generate_content(prompt)
        review_text = response.text.strip()
        return JSONResponse(content={"review": review_text})
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
