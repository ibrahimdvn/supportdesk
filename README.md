# SupportDesk - Professional SLA Tracking & Support Ticket System

A modern, enterprise-grade, full-stack Support Ticket System designed for internal company usage and customer triage management. Built with a clean, scalable architecture, premium responsive dark-mode aesthetics, dynamic Role-Based Access Control (RBAC), and full bilingual Turkish/English localization.

---

## 🌟 Key & Premium Features

### 1. High-Fidelity Pre-Login Welcome Portal
- **Rich Dark-Mode Visual Aesthetics:** Styled with sleek gradients, glassmorphism panel backdrops, custom biotech and micro-animations.
- **Real-Time SLA & KPI Indicators:** Displays SLA Adherence metrics (e.g. 99.9%), response latency times (<15 Min), collaborative triage distributions, and active system health.
- **Role-Based Entry:** Separate portals for employees and administrators.

### 2. Role-Based Access with Individual Permissions
- The application has two roles: Employee and Admin.
- Administrators can grant or revoke ticket creation, viewing all tickets, changing status or priority, and assigning tickets.
- Permissions are stored in the database and enforced by the API. Administrators retain all permissions.
- Without permission to view all tickets, users can see tickets they created or that are assigned to them.
- Permission changes apply to subsequent API requests. Refresh or navigate to another page to update the visible controls.
- Deleting a user permanently deletes their created tickets and related comments, as well as their comments on other tickets. Their assignments on remaining tickets are cleared.

### 3. Fully Bilingual Localization (TR / EN)
- **Global Translation Engine:** Leverages a lightweight, highly-optimized Zustand-driven language store with complete support for Turkish and English.
- **Cohesive Language Selector:** A floating glass-globe dropdown selector present across the pre-login welcome page, login/register portals, client dashboards, and administrative screens.
- **Seamless Localized UI Assets:** Localizes all dynamic statuses, priority levels, categories, form inputs, placeholder prompts, card descriptions, warning banners, and administrative logs.

### 4. Interactive Ticket & Comment Triage
- **Process History & Progress Logging:** Provides detailed activity tracking and sequential comments on ticket detail pages.
- **Administrative Deletion:** Admins can delete irrelevant comment notes with a customized warning modal that overlays beautifully on top of existing processes.
- **Dynamic State Locks:** Blocks standard clients from changing bilet statuses or priorities unless explicitly customized by an administrator.

### 5. Custom Corporate Branding
- **Futuristic 3D Vektörel Favicon:** A customized dark-neon glowing Ticket badge replacing standard Vite presets.
- **Smart Back-Navigation:** Placed a floating, motion-animated back-navigation button on login and registration pages to instantly return users to the Welcome screen.

---

## 🛠️ Tech Stack

### Frontend (Client-side)
- **Core Library:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS 3 & Custom Glassmorphic HSL Tokens
- **State Management:** Zustand (Auth Store & Language Store)
- **HTTP Client:** Axios (Centralized API client with interceptors)
- **Icons:** Lucide-React

### Backend (Server-side)
- **Runtime:** ASP.NET Core Web API 10.0
- **Database ORM:** Entity Framework Core
- **Database Engine:** SQLite
- **Security:** JWT (JSON Web Tokens) Bearer Auth, BCrypt password hashing
- **Deployment:** Docker & Docker Compose

---

## 📁 Architecture Overview

```mermaid
graph TD
    Client[React Frontend / Vite] -->|Axios HTTP Requests| API[ASP.NET Core Web API 10.0]
    API -->|Entity Framework Core| DB[(PostgreSQL Database)]
```

### Backend Directory Structure
- `Models/`: Core Domain entities, system role declarations, and database schemas.
- `DTOs/`: Scalable request/response data shapes.
- `Services/`: Decoupled business logic implementations.
- `Data/`: DB Context configuration, migration scripts, and entity modeling.
- `Controllers/`: Secure HTTP routes and authorization filters.

### Frontend Directory Structure
- `src/components/`: Reusable common components (e.g. Language Selector, Form Inputs).
- `src/pages/`: Page containers (e.g. Welcome Page, Login/Register portals, Dashboards, Ticket Details).
- `src/store/`: Centralized state management stores (Auth and Translation stores).
- `src/locales/`: Localization mapping dictionaries (`translations.ts`).
- `src/lib/`: Axios client initialization and response handling.

---

## 🚀 Setup & Local Execution

### Prerequisites
- .NET 10.0 SDK
- Node.js 20+

### 1. Backend Bootup
```bash
cd backend
dotnet run
```
The API applies SQLite migrations on startup. The database path is configured in `backend/appsettings.json`.

`backend/appsettings.json` contains example settings only. Keep real secrets in environment variables or .NET user secrets, not in Git. For example, set `JwtSettings__Secret` to a unique, securely generated secret before deployment. The example JWT key is public and must not be used in production.

The SQLite database and its journal files are excluded from Git and Docker build contexts. Accounts, tickets, and per-user permission changes remain local and are not included in the repository. A fresh database is created and migrated when the API starts.

### 2. Frontend Bootup
```bash
cd frontend
npm install
npm run dev
```
*The React app will instantly boot up at: `http://localhost:5173/`*

### Permission integration test
After building the backend, run `node --test backend/tests/ticket-permissions.test.cjs` from the project root. The test starts an isolated API with a temporary SQLite database.

---

## 🔒 Administrative Credentials

- **Admin Username:** `admin`
- **Default Password:** `123456`

These credentials are publicly known development defaults. Change the administrator password immediately and do not expose an installation using the default credentials.

---

## 📝 Recent Releases & Improvements
- [x] Implemented Pre-Login Corporate Welcome Page.
- [x] Implemented Granular User Permission Toggles and Overrides.
- [x] Added dynamic role assignment drop-downs to admin screen.
- [x] Configured Turkish / English translation libraries across all pages.
- [x] Custom glowing 3D ticket browser icon and matching page titles.
- [x] Smooth back navigation flows on authorization portals.
