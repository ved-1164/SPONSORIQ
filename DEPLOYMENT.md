# 🚀 SPONSORIQ Deployment Guide — Render Cloud Platform

This guide provides instructions to deploy the complete **SPONSORIQ** platform (FastAPI backend + Vite React Dribbble-styled UI + AI Strategy Analyst) to [Render](https://render.com).

---

## 🌟 Architecture Overview

SPONSORIQ is configured for **Unified Full-Stack Deployment**:
- A single Render Web Service hosts the FastAPI application and simultaneously serves the pre-compiled React frontend at `/` and client routes.
- **Zero CORS hurdles**: Both the API (`/api/*`) and the frontend dashboard share the same domain (`https://<your-service>.onrender.com`).
- **Single URL**: One public link for the entire dashboard, API docs (`/docs`), and health check (`/health`).
- **Automatic Startup Seeding**: On first boot, SQLite automatically seeds all 180 brands, 24 confirmed partnerships, 20 payment records (INR 14.98L cash collected), and 8 operational tasks.

---

## 📋 Required Environment Variables

When creating your service on Render, add these environment variables:

| Key | Suggested Value | Description |
| :--- | :--- | :--- |
| `GROQ_API_KEY` | `gsk_your_groq_api_key` | Groq Cloud API Key for AI Strategy Analyst & Executive Copilot |
| `GROQ_MODEL` | `qwen/qwen3.8-27b` | High-speed LLM model on Groq Cloud |
| `EVENT_NAME` | `Fugacity 2026` | Target collegiate festival branding |
| `CURRENCY` | `INR` | Standard transaction currency |
| `PYTHON_VERSION` | `3.11.8` | Recommended Python runtime |
| `NODE_VERSION` | `22` | Recommended Node.js runtime (requires Node >= 20.18 or 22 for Vite 8 / rolldown) |

---

## 🛠️ Deployment Methods on Render

### Method 1: Render Blueprint (Recommended — 1-Click)

The repository includes a ready-to-use [`render.yaml`](./render.yaml).

1. Log in to [dashboard.render.com](https://dashboard.render.com).
2. Click **New +** in the top navigation and select **Blueprint**.
3. Connect your GitHub repository: `https://github.com/ved-1164/imbesideyou-fde-task`.
4. Render will detect `render.yaml` and parse the service definition.
5. In the **Environment Variables** prompt:
   - Provide `GROQ_API_KEY`: *(enter your Groq API key)*
6. Click **Apply**.
7. Render will automatically build the frontend, install backend packages, and launch the service!

---

### Method 2: Manual Web Service Setup (Render Dashboard)

If you prefer to configure manually via the Render UI:

1. In Render Dashboard, click **New +** > **Web Service**.
2. Connect your GitHub repository.
3. Configure the following fields:
   - **Name**: `sponsoriq-dashboard`
   - **Region**: Oregon (US West) or closest region
   - **Branch**: `main`
   - **Root Directory**: *(leave blank — uses repository root)*
   - **Runtime**: `Python 3`
   - **Build Command**:
     ```bash
     pip install -r backend/requirements.txt
     ```
   - **Start Command**:
     ```bash
     cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Plan**: `Free`
4. Expand **Advanced** > **Environment Variables** and add:
   - `GROQ_API_KEY` = `gsk_your_groq_api_key`
   - `GROQ_MODEL` = `qwen/qwen3.8-27b`
   - `EVENT_NAME` = `Fugacity 2026`
   - `CURRENCY` = `INR`
   - `PYTHON_VERSION` = `3.11.8`
   - `NODE_VERSION` = `22`
5. Click **Create Web Service**.

---

### Method 3: Docker Deployment (Maximum Consistency)

The repository also includes a multi-stage [`Dockerfile`](./Dockerfile) that builds Vite and runs Python:

1. In Render Dashboard, click **New +** > **Web Service**.
2. Connect your GitHub repository.
3. Set **Runtime** to `Docker`.
4. Render detects the `Dockerfile` automatically.
5. Add the environment variables (`GROQ_API_KEY`, etc.).
6. Click **Create Web Service**.

---

## 🔄 Pushing Latest Changes to GitHub

To update your repository before triggering the build on Render:

```bash
# 1. Check Git status
git status

# 2. Stage files
git add backend frontend data Dockerfile render.yaml .dockerignore .gitignore .env.example DEPLOYMENT.md README.md

# 3. Commit changes
git commit -m "feat(deploy): configure unified Render deployment, Dockerfile, and Blueprint"

# 4. Push to remote
git push origin main
```

*(If your branch has diverged from remote, run `git pull --rebase origin main` before pushing.)*

---

## ✅ Post-Deployment Verification Checklist

Once your Render deployment completes and shows **Live**:

1. **Dashboard UI**: Visit `https://<your-service>.onrender.com/` — The Twisty Dribbble Finance UI should render with the soft-gray canvas, stem-and-dot Income Tracker, Recent Projects accordion, and Let's Connect leads.
2. **Collections & Tasks**: Check the Collections table (20 records totaling INR 14.98L cash collected) and Tasks board (8 operational tasks).
3. **Kabir Shah Stats**: Scroll to the "Team Workload & Deal Closures" chart — Kabir Shah displays 6 confirmed partnerships, 14 opportunities, and INR 5.4L value.
4. **AI Strategy Analyst**: Click on the AI Analyst widget or Copilot and ask a query (e.g., *"What is our revenue gap?"*). It will analyze the database and respond using the Groq Qwen model.
5. **Health Endpoint**: Visit `https://<your-service>.onrender.com/health` — Returns `{"status": "healthy", "version": "1.0.0"}`.
6. **API Documentation**: Visit `https://<your-service>.onrender.com/docs` — Interactive Swagger UI displaying all endpoints.
