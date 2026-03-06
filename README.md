# HRMS Lite

A lightweight Human Resource Management System built with **React + FastAPI + MongoDB**.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Motor |
| Database | MongoDB Atlas |

---

## Project Structure

```
hrms/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── vercel.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── lib/api.js
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Employees.jsx
    │   │   └── Attendance.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── .env
```

---

## Setup & Run Locally

### 1. Clone the repo

```bash
git clone https://github.com/pankajneema/atharahrms.git
cd hrms-lite
```

---

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
MONGODB_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=hrms_lite
```

Run the server:

```bash
uvicorn main:app --reload --port 8000
```

Backend running at → `http://localhost:8000`  
API docs at → `http://localhost:8000/docs`

---

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend/`:

```env
VITE_API_URL=http://localhost:8000
```

Run the app:

```bash
npm run dev
```

Frontend running at → `http://localhost:5173`

---

## Deployment (Both on Vercel)

### Step 1 — MongoDB Atlas (Database)

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → create free cluster
2. Create a database user with username & password
3. Network Access → Allow `0.0.0.0/0`
4. Copy the connection string

---

### Step 2 — Deploy Backend on Vercel

Create `backend/vercel.json`:

```json
{
  "version": 2,
  "builds": [{ "src": "main.py", "use": "@vercel/python" }],
  "routes": [{ "src": "/(.*)", "dest": "main.py" }]
}
```

Then deploy:

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Set **Root Directory** → `backend`
4. Add **Environment Variables**:

| Key | Value |
|---|---|
| `MONGODB_URL` | your Atlas connection string |
| `DB_NAME` | `hrms_lite` |

5. Click **Deploy**

Backend URL → `https://hrms-lite-backend.vercel.app`

---

### Step 3 — Deploy Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import the **same GitHub repo**
3. Set **Root Directory** → `frontend`
4. Add **Environment Variables**:

| Key | Value |
|---|---|
| `VITE_API_URL` | your backend Vercel URL from Step 2 |

5. Click **Deploy**

Frontend URL → `https://hrms.curiousdevs.com`

---

## Live URLs

| Service | Platform | URL |
|---|---|---|
| 🌐 Frontend | Vercel | `https://hrms.curiousdevs.com` |
| ⚙️ Backend | Vercel | `https://hrmsApi.curiousdevs.com` |
| 🗄️ Database | MongoDB Atlas | Cloud |
