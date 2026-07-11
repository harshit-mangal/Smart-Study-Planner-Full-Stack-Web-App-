# Smart Study Planner

A full-stack study planning app with **AI-powered scheduling**, progress tracking, and a kanban task board. Built for students, professionals, and anyone learning something new.

## Features

- **AI Study Scheduler** — Priority algorithm based on difficulty, deadlines, and remaining hours
- **Smart Insights** — Personalized tips (overdue warnings, focus recommendations)
- **Progress Dashboard** — Charts, weekly plan, and subject progress bars
- **Subject Management** — Quick-add templates, edit/delete, deadline tracking
- **Task Board** — Kanban-style to-do / in-progress / done workflow
- **Flexible Auth** — Try instantly as guest, or create an account with JWT
- **Customizable Settings** — Daily hours, session length, skip weekends

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React, Vite, Recharts, Lucide Icons |
| Backend  | Node.js, Express                    |
| Database | SQLite (via Sequelize)              |
| Auth     | JWT + bcrypt                        |

## Quick Start

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

Server runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App opens at `http://localhost:5173`

## How the AI Works

The scheduler calculates a **priority score** for each subject:

```
Priority = (Difficulty × Remaining Hours × Urgency) ÷ Days Until Deadline
```

- **Urgency boost**: 2.5× for overdue, 2× for due tomorrow, 1.5× for due within 3 days
- **Session chunking**: Splits study into focused blocks (default 2h max)
- **Daily limits**: Respects your configured hours-per-day
- **Weekend skip**: Optional setting to schedule only weekdays

## API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | `/api/auth/register`            | Create account           |
| POST   | `/api/auth/login`               | Sign in                  |
| POST   | `/api/auth/guest`               | Guest access (no signup) |
| GET    | `/api/auth/me`                  | Current user             |
| PUT    | `/api/auth/preferences`         | Update study settings    |
| GET    | `/api/subjects`                 | List subjects            |
| POST   | `/api/subjects`                 | Add subject              |
| POST   | `/api/ai/generate`              | Generate AI schedule     |
| GET    | `/api/ai/schedule`              | Get schedule             |
| GET    | `/api/stats/dashboard`          | Dashboard stats + insights |
| GET    | `/api/tasks`                    | List tasks               |

## Environment Variables (optional)

Create `backend/.env`:

```
PORT=5000
JWT_SECRET=your-secret-key
```

## License

MIT
