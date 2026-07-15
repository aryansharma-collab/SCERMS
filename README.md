<div align="center">
  
# 🎓 SCERMS
### Smart College Event & Resource Management System

A full-stack web application that centralises college event scheduling, resource booking, conflict prevention, and admin approval workflows into a single unified platform.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)

[Explore Features](#-features) • [Installation](#-getting-started) • [API Documentation](#-api-reference)

</div>

---

## 📊 Project Dashboard

<table align="center" width="100%">
  <tr>
    <td align="center" width="33%">
      <h3>🔒 Secure Auth</h3>
      <p>JWT-based login with access/refresh token rotation & RBAC</p>
    </td>
    <td align="center" width="33%">
      <h3>📅 Smart Scheduling</h3>
      <p>Real-time hourly grids with zero double-booking via MySQL locking</p>
    </td>
    <td align="center" width="33%">
      <h3>🔔 Live Alerts</h3>
      <p>Socket.io push notifications & Email alerts for events</p>
    </td>
  </tr>
</table>

---

## ✨ Features

<details open>
<summary><b>🛠 Core Modules</b></summary>
<br>

- **Authentication** — JWT-based login with access/refresh token rotation, bcrypt password hashing, and role-based access control (Admin, Faculty, Student).
- **Event Management** — Full event lifecycle with a strict state machine: `draft → pending → approved / rejected`.
- **Resource Booking** — Browse halls, labs, projectors, and equipment with real-time hourly availability grids.
- **Conflict Engine** — MySQL row-level locking (`SELECT ... FOR UPDATE`) guarantees zero double-bookings under concurrent load.
- **Approval Workflow** — Admin reviews pending events, approves or rejects with comments. Bookings auto-confirm or cancel accordingly.
- **Notifications** — Multi-channel dispatch: database persistence, Socket.io real-time push, and email via Nodemailer.
- **Reports & Analytics** — Dashboard stats, per-resource utilisation charts, and CSV export for event data.
- **Auto-Release** — Cron job runs every 5 minutes to release expired bookings automatically.
</details>

<details>
<summary><b>🎨 UI/UX Highlights</b></summary>
<br>

- Professional dark theme inspired by Linear/GitHub
- Responsive layout with collapsible sidebar
- Role-aware navigation and content
- Real-time notification bell with unread count
- Multi-step event creation wizard
</details>

---

## 🏗 Architecture

```mermaid
graph TD
    Client["💻 Client (React, Tailwind)"] -->|HTTP/REST| API["⚙️ API Gateway (Express)"]
    Client -->|WebSocket| WS["🔌 Real-time (Socket.io)"]
    API --> Auth["🛡️ Auth & RBAC"]
    API --> Engine["🚀 Core Logic & Conflict Engine"]
    Engine --> DB[("🗄️ MySQL Database")]
    Engine --> Cache[("⚡ Redis Cache")]
    Engine --> Mail["📧 Nodemailer"]
```

---

## 🚀 Getting Started

<details>
<summary><b>1. Prerequisites & Installation</b></summary>
<br>

| Requirement | Version |
|------------|---------|
| Node.js | 18+ |
| MySQL | 8.0+ |
| Redis | 7+ (optional) |

```bash
# Clone the repository
git clone <repo-url>
cd SPM

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```
</details>

<details>
<summary><b>2. Environment Setup</b></summary>
<br>

Create `server/.env` from the template:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=scerms

# JWT & App
JWT_SECRET=your-secret-key-change-this
JWT_REFRESH_SECRET=your-refresh-secret-change-this
PORT=5000
CLIENT_URL=http://localhost:5173
```
</details>

<details>
<summary><b>3. Database Setup</b></summary>
<br>

```bash
# Connect to MySQL and run the schema
mysql -u root -p < db/schema.sql

# Seed demo data
mysql -u root -p < db/seed.sql
```
</details>

<details>
<summary><b>4. Run the App</b></summary>
<br>

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```
</details>

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@college.edu` | `Admin@123` |
| **Faculty**| `priya.sharma@college.edu` | `Admin@123` |
| **Student**| `aryan.kumar@college.edu` | `Admin@123` |

---

## 📡 API Reference

<details>
<summary><b>🔑 Authentication (`/api/auth`)</b></summary>

- `POST /register` - Register a new user
- `POST /login` - Login and receive JWT tokens
- `POST /refresh` - Rotate refresh token
- `POST /logout` - Revoke refresh token
- `GET /me` - Get current user profile (Auth required)
</details>

<details>
<summary><b>📅 Events (`/api/events`)</b></summary>

- `GET /` - List events
- `GET /:id` - Event detail with bookings
- `POST /` - Create event as draft
- `POST /:id/submit` - Submit for approval
</details>

<details>
<summary><b>🏢 Resources & Bookings (`/api/resources` & `/api/bookings`)</b></summary>

- `GET /api/resources` - List all resources
- `GET /api/resources/:id/availability` - Hourly availability grid
- `POST /api/bookings` - Book a resource
</details>

---

## 📂 Project Structure

```text
SPM/
├── client/           # React 19 Frontend (Vite, Tailwind, Framer Motion)
├── server/           # Node.js Backend (Express, JWT, MySQL)
├── db/               # SQL Schema & Seed scripts
└── PROJECT_EXPLANATION.md
```

<div align="center">
  <br>
  <i>Built with ❤️ using React, Express, and MySQL.</i>
</div>
