# AI-Powered HCP CRM

A modern, streamlined CRM system for Healthcare Professional (HCP) management, featuring a **LangGraph-powered AI Agent** that extracts interaction details directly from conversation logs.

## 🚀 Features
- **Intelligent Extraction**: AI automatically captures HCP names, specialties, materials provided, and follow-up questions from chat.
- **Single-Table Architecture**: Simplified PostgreSQL database for high performance and low complexity.
- **Real-time UI**: Responsive React frontend with instant form-population from AI insights.
- **Agentic Workflows**: Multi-step AI reasoning for sentiment analysis and task scheduling.

---

## 🛠️ Tech Stack
- **Frontend**: React, Vite, Redux Toolkit, Lucide Icons.
- **Backend**: FastAPI (Python), SQLAlchemy, LangGraph.
- **Database**: PostgreSQL (Neon).
- **AI Models**: Groq (Llama-3.3-70B), Mistral.

---

## ⚙️ Local Setup

### 1. Prerequisites
- Python 3.9+
- Node.js 18+
- Neon PostgreSQL Database (or any PostgreSQL)

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt  # Ensure you have a requirements.txt
cp .env.example .env
# Fill in your API keys in the new .env file
uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🔒 Securely Adding to GitHub

To push this project to GitHub without exposing your secrets, follow these steps:

### 1. Verify `.gitignore`
The root `.gitignore` is already configured to skip sensitive files. Ensure it contains:
```text
backend/.env
backend/venv/
frontend/node_modules/
```

### 2. Initializing Git
```bash
# In the project root
git init
git add .
git commit -m "Initial commit"
```

### 3. Create a Remote Repo
1. Go to [GitHub](https://github.com/new).
2. Create a **Private** repository.
3. Link your local repo:
```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### 4. Important Warning
**NEVER** commit the `.env` file. If you accidentally do:
1. Delete the `.env` file immediately.
2. Run `git filter-branch` or `BFG Repo-Cleaner` to scrub history.
3. **Rotate your API keys** immediately.

---

## 📄 Documentation
Detailed architecture and data flow can be found in [ARCHITECTURE.md](./ARCHITECTURE.md).
