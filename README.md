# SupportDesk - SLA Tracking & Support Ticket System

A modern, full-stack support ticket management application built for internal company operations and customer triage, featuring bilingual localization (English / Turkish) and granular role-based access control.

---

## ✨ Key Features

### 1. Welcome Portal & Live Indicators
- **Dark-Mode Interface:** Built with glassmorphism card layouts and smooth UI transitions.
- **Live SLA & Performance Overview:** Displays SLA adherence rates, average response times, and system health prior to login.
- **Role-Based Entry:** Dedicated sign-in flows for employees and administrators.

### 2. Role & User-Based Access Control (RBAC)
- Supports two primary roles: **Employee** and **Admin**.
- Administrators can grant or revoke permissions per user for creating tickets, viewing all tickets, updating status or priority, and assigning tickets.
- Users without permission to view all tickets can only access tickets they created or were assigned to.
- Deleting a user permanently removes their created tickets and comments, and clears their assignments from remaining tickets.

### 3. Bilingual Interface (EN / TR)
- Supports instant switching between **English** and **Turkish** across the welcome portal, login screens, and dashboards.
- Ticket statuses, priority levels, categories, and alert messages adapt automatically to the selected language.

### 4. Interactive Ticket & Comment Management
- **Activity History:** Tracks step-by-step progress logs and chronological comments on each ticket detail page.
- **Administrative Controls:** Admins can remove irrelevant comments via a confirmation modal, while unauthorized users are restricted from modifying ticket status or priority.

---

## 🛠️ Tech Stack

**Frontend**
- React 18 & TypeScript (Vite)
- Tailwind CSS
- Zustand (State & language management)
- Axios & Lucide Icons

**Backend**
- ASP.NET Core Web API (.NET 10.0)
- Entity Framework Core & SQLite
- JWT Authentication & BCrypt password hashing
- Docker & Docker Compose support

---
