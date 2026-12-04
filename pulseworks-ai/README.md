# PulseWorks AI — Role-Based Workspace Task Management Platform

Full-stack MERN application built strictly to the **PulseWorks AI** specification (`SCR-01` through `SCR-05`), featuring JWT + bcrypt authentication, Role-Based Access Control (`member` vs `admin`), Task CRUD with strict validation, Drag-and-Drop file attachments (PNG/JPG, max 5 MB), Activity Feed, and AI Summary / Document Q&A.

## Project Structure

```text
pulseworks-ai/
├── server/
│   ├── config/          # Environment variables, constants, MongoDB connection
│   ├── controllers/     # Auth, Tasks, Attachments, AI, Admin, Activity handlers
│   ├── middleware/      # JWT auth guard, RBAC role guard, Multer uploader, error handler
│   ├── models/          # Mongoose schemas (User, Task, Activity)
│   ├── routes/          # Express REST routes (/api/v1/*)
│   ├── uploads/         # Local disk storage for uploaded PNG/JPG attachments
│   ├── seed.js          # Optional script to seed demo admin, member & sample tasks
│   └── index.js         # Express server entrypoint
└── client/
    ├── src/
    │   ├── components/  # SystemBanner, Navbar, Sidebar, TaskCard, Modals, AI cards
    │   ├── context/     # AuthContext (session, user, global search)
    │   ├── layouts/     # PublicLayout, AppLayout
    │   ├── routes/      # ProtectedRoute, AdminRoute, AppRoutes
    │   ├── pages/       # Login, Signup, TasksDashboard, CreateTask, TaskDetail, Analytics, Settings, Admin
    │   ├── services/    # Modular fetch API clients
    │   ├── styles/      # Global wireframe-faithful stylesheet
    │   ├── App.jsx
    │   └── index.jsx    # React root entrypoint
    ├── index.html
    └── vite.config.js
```

## Quick Start (Windows PowerShell / Terminal)

### 1. Setup & Run Backend (`server/`)

```powershell
cd pulseworks-ai\server
copy .env.example .env
```

Edit `server\.env` with your MongoDB URI (local MongoDB or MongoDB Atlas) and a strong `JWT_SECRET`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/pulseworks_ai
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
```

Install dependencies and start the server:

```powershell
npm install
npm run seed   # Optional: creates demo admin & member accounts + sample tasks
npm run dev
```

Demo accounts created by `npm run seed`:
- **Admin:** `admin@pulseworks.ai` / `Admin@123`
- **Member:** `member@pulseworks.ai` / `Member@123`

### 2. Setup & Run Frontend (`client/`)

Open a second terminal:

```powershell
cd pulseworks-ai\client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register account, hash password (bcrypt), return JWT + httpOnly cookie |
| `POST` | `/api/v1/auth/login` | Public | Validate credentials, issue JWT + httpOnly cookie |
| `POST` | `/api/v1/auth/logout` | Authenticated | Clear session cookie |
| `GET` | `/api/v1/auth/me` | Authenticated | Get signed-in user profile and role |
| `GET` | `/api/v1/tasks` | Authenticated | List tasks (supports `?status=`, `?priority=`, `?search=`) |
| `POST` | `/api/v1/tasks` | Authenticated | Create task (enforces 3–120 char title) |
| `GET` | `/api/v1/tasks/:id` | Authenticated | Get full task details and attachments |
| `PATCH` | `/api/v1/tasks/:id` | Authenticated | Update task fields |
| `DELETE` | `/api/v1/tasks/:id` | Authenticated | Delete task and remove attached files from disk |
| `POST` | `/api/v1/tasks/:id/attachments` | Authenticated | Upload PNG/JPG (max 5 MB) via `multipart/form-data` |
| `DELETE` | `/api/v1/tasks/:id/attachments/:attachmentId` | Authenticated | Delete attachment sub-document and disk file |
| `POST` | `/api/v1/tasks/:id/summarize` | Authenticated | Generate AI summary for task (Gemini API or built-in synthesis) |
| `POST` | `/api/v1/tasks/:id/ask` | Authenticated | Ask questions about task & attachments with source citations |
| `GET` | `/api/v1/activities` | Authenticated | Recent workspace activity feed |
| `GET` | `/api/v1/admin/users` | Admin Only | Paginated user list (returns `403 Forbidden` for non-admin) |
