# MyTimesheetPlatform

A full-stack corporate timesheet management platform. It supports multiple roles — Administrator, Manager, and Employee — with timesheet tracking, project management, notifications, reporting, and export capabilities.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Database Setup (BACPAC File)](#database-setup-bacpac-file)
4. [Backend Configuration](#backend-configuration)
5. [Running the Application (Local Development)](#running-the-application-local-development)
6. [Running with Docker](#running-with-docker)
7. [Login Credentials](#default-login-credentials)
8. [Application Walkthrough](#application-walkthrough)
9. [API Documentation (Swagger)](#api-documentation-swagger)
10. [Project Structure](#project-structure)
11. [Tech Stack Summary](#tech-stack-summary)

---

## Architecture Overview

| Layer | Technology | Description |
|---|---|---|
| Frontend | React 19 + Vite + TailwindCSS | Single-page app, port **56556** |
| Frontal API | ASP.NET Core Web API | Core business service, port **5000** |
| Lateral API | ASP.NET Core Web API | Admin/system service, port **5001** |
| Database | SQL Server (SQLEXPRESS) | `MyTimesheetApplication` database |

---

## Prerequisites

Make sure the following are installed before running the application:

- [.NET SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/) and npm
- [SQL Server Express](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (or SQL Server Developer)
- [SQL Server Management Studio (SSMS)](https://learn.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms) — for importing the BACPAC
- [Redis](https://redis.io/downloads/) (or use Docker for Redis only)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) *(optional, only needed for Docker setup)*

---

## Database Setup (BACPAC File)

The project includes a pre-built `.bacpac` database file with all the schema and seed data already in place.

### Step 1 — Import the BACPAC into SQL Server

1. Open **SQL Server Management Studio (SSMS)**.
2. Connect to your local SQL Server instance: `(local)\SQLEXPRESS` (or `localhost\SQLEXPRESS`).
3. In the **Object Explorer**, right-click on **Databases** → select **Import Data-tier Application...**.
4. Click **Next** on the introduction screen.
5. Click **Browse** and navigate to the `.bacpac` file included in the project.
6. Click **Next**.
7. Set the **New database name** to: `MyTimesheetApplication`
8. Click **Next**, then **Finish** and wait for the import to complete.
9. Verify the database appears in **Object Explorer** under **Databases**.

### Step 2 — Verify the Connection String

The connection string is already configured in `appsettings.json` for both services:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(local)\\SQLEXPRESS;Database=MyTimesheetApplication;Trusted_Connection=True;TrustServerCertificate=True"
}
```

> **Note:** If your SQL Server instance name is different (e.g., `localhost` or `.\SQLEXPRESS`), update `Server=` in the `appsettings.json` files for both services:
> - `MyTimesheetPlatform.Services.FrontalService/appsettings.json`
> - `MyTimesheetPlatform.Services.LateralService/appsettings.json`

---

## Backend Configuration

### AI Chatbot Integration (TimeSync Chat)

The platform features an intelligent virtual assistant, **TimeSync Chat**, which helps managers and employees interact with their timesheet data, query project statistics, or get assistance using natural language. This feature is managed by the `AiChatController` in the **Frontal Service**.

#### 1. How It Works

The chatbot system acts as a middleware bridge between your application database and a Large Language Model (LLM) API like OpenAI's GPT:

1. **User Prompt** — The client (React app) sends a prompt to the `/api/aichat` endpoint.
2. **Context Enrichment** — The `AiChatController` queries the DB via CQRS to grab relevant contextual data (e.g., current user's projects, pending timesheets).
3. **API Call** — The backend packages the system prompt, context, and user prompt, and sends them to OpenAI using your secure API key.
4. **Response** — The backend returns the streaming or raw text response to the React frontend.

#### 2. Configuration & API Key Setup

To prevent exposing secret keys in your source code, the API key must be strictly kept out of your version-controlled files. You have three ways to configure this depending on your environment.

**Option A: Local Development via .NET User Secrets (Highly Recommended)**

Using `.NET User Secrets` stores your keys in a secure, local system folder completely outside your project directory, ensuring they never get pushed to Git.

1. Open a terminal and navigate to the Frontal Service project directory:
   ```bash
   cd MyTimesheetPlatform.Services.FrontalService
   ```
2. Initialize user secrets for the project (if not already done):
   ```bash
   dotnet user-secrets init
   ```
3. Set your OpenAI API key and settings using the command line:
   ```bash
   dotnet user-secrets set "AiChatSettings:ApiKey" "sk-proj-your-actual-api-key"
   ```

---

## Running the Application (Local Development)

You need to start three separate processes: the two backend APIs and the frontend.

### Step 1 — Start the Frontal Service (Main API — Port 5000)

Open a terminal in the project root and run:

```bash
dotnet run --project MyTimesheetPlatform.Services.FrontalService
```

- Service: http://localhost:5000
- Swagger UI: http://localhost:5000/swagger
- On first run, the seeder automatically creates the default admin user and seed data.

### Step 2 — Start the Lateral Service (Admin API — Port 5001)

Open a second terminal in the project root and run:

```bash
dotnet run --project MyTimesheetPlatform.Services.LateralService
```

- Service: http://localhost:5001
- Swagger UI: http://localhost:5001/swagger

### Step 3 — Start the Frontend (Port 56556)

Open a third terminal and navigate to the frontend folder:

```bash
cd mytimesheetplatform.clients.website
npm install
npm run dev
```

- App: http://localhost:56556

---

## Running with Docker

To run everything (SQL Server, Redis, Frontal Service, Lateral Service) in containers:

```bash
docker-compose up --build
```

| Service | URL |
|---|---|
| Frontal API | http://localhost:5000 |
| Lateral API | http://localhost:5001 |
| SQL Server | localhost:1433 (SA password: `9kV#nN5*d!P2mG8$sT1^w`) |
| Redis | localhost:6379 |

> **Note:** When using Docker, the frontend still needs to run locally with `npm run dev`. The Docker Compose setup does not include the frontend container.

---

## Default Login Credentials

Used at http://localhost:56556/administration/login

| Field | Value |
|---|---|
| Email | admin@gmail.com |
| Password | Admin |

The administration panel is a separate system-level portal managed by the Lateral Service.

---

## Application Walkthrough

### Landing Page

- Visit http://localhost:56556 to see the landing page.
- Click **Login** to access the main application.

### Role: Manager

After logging in as a Manager, you are redirected to the Manager Dashboard (`/manager-dashboard`).

| Feature | Route | Description |
|---|---|---|
| Dashboard | `/manager-dashboard` | Team overview and KPIs |
| Projects | `/manager-projects` | Manage your team's projects |
| Project List | `/manager-project-list` | Full project list view |
| Project Archive | `/manager-project-archive` | View archived projects |
| Tasks | `/manager-tasks` | Create and assign tasks |
| Task List | `/manager-task-list` | Full task list view |
| Timesheets | `/manager-timesheets` | Review team timesheets |
| Chat | `/manager-chat` | Team messaging |

### Role: Employee / User / HR

After logging in, regular users ("employees") are taken to the Employee Dashboard (`/user-dashboard`).

### Administration Panel (System Admin)

The administration panel is accessible at http://localhost:56556/administration/login. This is a separate portal that uses the Lateral Service (port 5001).

| Feature | Route | Description |
|---|---|---|
| Dashboard | `/administration` | System overview |
| Users | `/administration/users` | Manage system users |
| Manage Users | `/administration/manage-users` | User list management |
| Roles | `/administration/roles` | Role management |
| System Logs | `/administration/system-logs` | View application logs |

---

## API Documentation (Swagger)

Both services expose Swagger UI in Development mode:

| Service | Swagger URL |
|---|---|
| Frontal Service | http://localhost:5000/swagger |
| Lateral Service | http://localhost:5001/swagger |

Available API controllers in the Frontal Service:

- `AuthController` — Login, token refresh
- `UserController` — User CRUD operations
- `ProjectController` — Project management
- `WorkTaskController` — Task management
- `AssignmentController` — Task assignments
- `TimesheetController` — Timesheet entries
- `NotificationController` — Notifications
- `AiChatController` — AI chat integration

---

## Project Structure

```
MyTimesheetPlatform/
├── MyTimesheetPlatform.Services.FrontalService/    # Main API (port 5000)
├── MyTimesheetPlatform.Services.LateralService/    # Admin API (port 5001)
├── MyTimesheetPlatform.Contexts.Management/        # EF Core DbContext + Migrations
├── MyTimesheetPlatform.Domains.Management/         # Domain entities
├── MyTimesheetPlatform.ServiceEngines.Management/  # CQRS Handlers (Queries/Commands)
├── MyTimesheetPlatform.Infrastructures.Management/ # Repository implementations
├── MyTimesheetPlatform.Common/                     # Shared utilities
├── mytimesheetplatform.clients.website/            # React + Vite Frontend
├── docker-compose.yml                              # Docker setup
└── MyTimesheetPlatform.slnx                        # Visual Studio solution
```

---

## Tech Stack Summary

### Backend

- ASP.NET Core 10 Web API
- Entity Framework Core (Code First + Migrations)
- CQRS pattern (MediatR)
- JWT Authentication
- Hangfire (background jobs)
- Redis (caching)
- Serilog (structured logging)
- BCrypt password hashing

### Frontend

- React 19
- Vite 8
- TailwindCSS
- React Router v7
- Axios
- Recharts (charts)
- ExcelJS + jsPDF (export)
- Framer Motion (animations)
- Lucide React (icons)
