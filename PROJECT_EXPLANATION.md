# SCERMS — Project Explanation (Hinglish)

> **SCERMS = Smart College Event & Resource Management System**
> Ye ek full-stack web application hai jo college ke events aur resources (halls, labs, projectors) ko manage karta hai.

---

## 🔧 Tech Stack — Kya Kya Use Kiya Hai

| Technology | Kaam Kya Hai |
|-----------|-------------|
| **React.js** | Frontend (jo user ko dikhta hai — pages, buttons, forms) |
| **Tailwind CSS** | Styling ke liye (CSS likhne ki jagah classes use karte hai jaise `bg-red-500`, `text-white`) |
| **Vite** | React app ko fast run karne ke liye dev server (webpack se bahut fast hai) |
| **Node.js** | Backend server — JavaScript server side pe chalata hai |
| **Express.js** | Node.js ke upar ek framework jo routes aur APIs banane me help karta hai |
| **MySQL** | Database — saara data yahan store hota hai (users, events, resources, bookings) |
| **Redis** | Cache — fast data access ke liye (optional hai, bina iske bhi chal jaata hai) |
| **JWT (JSON Web Token)** | Login/Authentication — user ko ek token milta hai jo prove karta hai ki wo logged in hai |
| **bcrypt** | Password hashing — password plain text me nahi, encrypted form me store hota hai |
| **Socket.io** | Real-time notifications — bina page refresh kiye notification aa jaata hai |
| **Nodemailer** | Email bhejne ke liye (event approve/reject hone pe email jaata hai) |
| **node-cron** | Scheduled jobs — har 5 minute me expired bookings ko auto-release karta hai |
| **Axios** | Frontend se backend ko API calls bhejne ke liye |
| **Recharts** | Admin Reports page pe bar charts banane ke liye |
| **Framer Motion** | Smooth animations ke liye (page transitions, modals) |
| **React Hot Toast** | Success/Error messages dikhane ke liye (green/red popups) |
| **React Router** | Page navigation — `/login`, `/dashboard`, `/events` etc. |

---

## 📁 Project Structure — Folder Kya Hai Kya

```
f:\SPM\
├── client/                 ← FRONTEND (React app)
│   ├── src/
│   │   ├── api/            ← Backend se baat karne ka code
│   │   ├── components/     ← Reusable UI parts (sidebar, modal, badge)
│   │   ├── context/        ← Auth state management (kaun logged in hai)
│   │   ├── hooks/          ← Custom React hooks
│   │   ├── pages/          ← Har ek page ka code
│   │   └── utils/          ← Helper functions
│   ├── index.html          ← Main HTML file
│   └── tailwind.config.js  ← Tailwind ki settings
│
├── server/                 ← BACKEND (Express app)
│   ├── config/             ← Database connection settings
│   ├── controllers/        ← Logic — kya karna hai jab API call aaye
│   ├── middleware/          ← Beech ka code — auth check, validation
│   ├── models/             ← Database queries (SQL)
│   ├── routes/             ← URL paths define karte hai
│   ├── services/           ← Business logic (conflict check, notifications)
│   ├── validators/         ← Input validation rules
│   ├── utils/              ← Helper tools (JWT, email)
│   └── index.js            ← Server start hota hai yahan se
│
└── db/                     ← DATABASE files
    ├── schema.sql          ← Tables banane ka SQL
    └── seed.sql            ← Demo data daalane ka SQL
```

---

## 🗄️ Database — Kaunsi Tables Hai

### 1. `users` — Registered Users
```
id | name | email | password_hash | role (admin/faculty/student) | created_at
```
- Har user ka naam, email, encrypted password, aur role store hota hai
- 3 roles hai: **admin** (approve karta hai), **faculty** (events banata hai), **student** (events banata hai)

### 2. `events` — Events
```
id | title | description | start_dt | end_dt | status | organiser_id | admin_comment
```
- Event ka title, description, start/end time
- **status** field bahut important hai — ye ek state machine follow karta hai:
  - `draft` → abhi sirf save kiya hai, submit nahi kiya
  - `pending` → submit kar diya, admin ke approval ka wait
  - `approved` → admin ne approve kar diya ✅
  - `rejected` → admin ne reject kar diya ❌

### 3. `resources` — Halls, Labs, Projectors
```
id | name | type | capacity | is_active
```
- College ke saare resources yahan hai (Main Auditorium, Computer Lab 1, Projector Unit etc.)
- `is_active` — admin isko on/off kar sakta hai

### 4. `bookings` — Resource Bookings
```
id | event_id | resource_id | start_dt | end_dt | status (held/confirmed/cancelled/released)
```
- Ye link karta hai ki kaunse event ne kaunsa resource book kiya hai
- `held` = temporarily hold (jab tak admin approve nahi karta)
- `confirmed` = admin ne approve kiya toh booking confirm ho gayi
- `cancelled` = admin ne reject kiya toh booking cancel
- `released` = time khatam hone ke baad auto-release (cron job karta hai)

### 5. `notifications`
```
id | user_id | type | message | is_read | created_at
```
- User ko notifications milte hai (event approved, rejected etc.)

### 6. `refresh_tokens`
```
id | user_id | token | expires_at
```
- JWT refresh tokens store hote hai (login session maintain karne ke liye)

---

## 🔐 Authentication — Login System Kaise Kaam Karta Hai

### Flow:
```
User login karta hai (email + password)
        ↓
Backend password check karta hai (bcrypt.compare)
        ↓
Sahi hai toh 2 tokens milte hai:
  - Access Token (8 ghante valid) → har API call me bhejte hai
  - Refresh Token (7 din valid) → access token expire ho jaaye toh naya le sakte hai
        ↓
Frontend tokens ko localStorage me save karta hai
        ↓
Har API request me Authorization header me token jaata hai:
  "Bearer eyJhbGciOiJI..."
```

### Important Files:
| File | Kaam |
|------|------|
| `server/utils/token.js` | JWT token banata aur verify karta hai |
| `server/middleware/auth.js` | Har protected route pe check karta hai ki token valid hai ya nahi |
| `server/middleware/rbac.js` | Role check — sirf admin hi approve kar sakta hai, student nahi |
| `server/controllers/auth.controller.js` | Register, Login, Logout, Refresh ka sara logic |
| `client/src/context/AuthContext.jsx` | Frontend pe track karta hai ki kaun logged in hai |
| `client/src/api/axios.js` | Har API call me token automatically attach karta hai, aur 401 aaye toh token refresh karta hai |

---

## ⚡ Conflict Engine — Double Booking Kaise Rokta Hai

Ye system ka sabse important part hai. Sochiye 2 students same time pe same hall book kar rahe hai — toh ek ko rokna padega.

### Kaise kaam karta hai:
```sql
-- Step 1: Transaction start karo
START TRANSACTION;

-- Step 2: Pehle check karo ki woh resource uss time pe free hai ya nahi
-- FOR UPDATE = row lock laga do, doosra koi read nahi kar sakta jab tak ye complete na ho
SELECT id FROM bookings 
WHERE resource_id = 1 
  AND status IN ('held', 'confirmed')
  AND start_dt < '2026-05-01 14:00:00' 
  AND end_dt > '2026-05-01 10:00:00'
FOR UPDATE;

-- Step 3: Agar koi result aaya = CONFLICT! Booking reject karo
-- Agar koi result nahi aaya = FREE HAI! Booking insert karo
INSERT INTO bookings (event_id, resource_id, start_dt, end_dt, status) 
VALUES (5, 1, '2026-05-01 10:00:00', '2026-05-01 14:00:00', 'held');

COMMIT;
```

**`FOR UPDATE`** — ye MySQL ka row-level lock hai. Matlab jab ek request check kar rahi hai ki hall free hai, toh doosri request wait karegi. Isse 100% guarantee hai ki double booking KABHI nahi hogi.

**File:** `server/services/conflict.service.js`

---

## 📋 Event Lifecycle — Event Ka Poora Flow

```
Student/Faculty event banata hai
        ↓
    [DRAFT] status me save hota hai
        ↓
"Submit for Approval" click karta hai
        ↓
    [PENDING] status me jaata hai
    + Resources HELD ho jaate hai (temporary lock)
    + Admin ko notification jaata hai
        ↓
Admin dekhta hai Approvals page pe
        ↓
  ┌─ APPROVE karta hai ──→ [APPROVED] + Bookings CONFIRMED + Organiser ko notification
  │
  └─ REJECT karta hai ───→ [REJECTED] + Bookings CANCELLED + Organiser ko notification + comment
```

### Important Files:
| File | Kaam |
|------|------|
| `server/controllers/event.controller.js` | Event create, update, delete, submit, approve, reject — saara logic |
| `server/models/event.model.js` | Database queries for events |
| `server/services/notification.service.js` | Approve/reject hone pe 3 jagah notification bhejta hai: DB, Socket.io, Email |

---

## 🔔 Notification System — 3 Channels

Jab kuch important hota hai (event approved, rejected etc.), toh notification 3 jagah jaata hai:

1. **Database** — `notifications` table me save hota hai (permanent record)
2. **Socket.io** — Real-time push — bina refresh kiye browser me dikhta hai (bell icon pe)
3. **Email** — Nodemailer se email jaata hai (development me Ethereal fake SMTP use hota hai)

**File:** `server/services/notification.service.js`

---

## 🖥️ Frontend Pages — Kaun Sa Page Kya Karta Hai

### Public Pages (bina login ke accessible):
| Page | File | Kaam |
|------|------|------|
| Login | `pages/Login.jsx` | Email/password se login, demo credentials available |
| Register | `pages/Register.jsx` | Naya account banana (Student ya Faculty) |

### Protected Pages (login ke baad hi accessible):
| Page | File | Kaun Dekh Sakta Hai | Kaam |
|------|------|-------------------|------|
| Dashboard | `pages/Dashboard.jsx` | Sabhi | Stats cards (admin), quick actions (student/faculty), recent events |
| Events | `pages/Events.jsx` | Sabhi | Events ki list, search aur filter ke saath |
| Event Detail | `pages/EventDetail.jsx` | Sabhi | Ek event ki poori detail, approve/reject buttons |
| Create Event | `pages/CreateEvent.jsx` | Student, Faculty | 3-step wizard: Details → Resources → Review |
| Resources | `pages/Resources.jsx` | Sabhi | Saare resources ki grid, type filter |
| Availability | `pages/ResourceAvailability.jsx` | Sabhi | Ek resource ka hourly schedule (green=free, red=booked) |

### Admin-Only Pages:
| Page | File | Kaam |
|------|------|------|
| Approvals | `pages/AdminApprovals.jsx` | Pending events ki table, approve/reject buttons |
| Manage Resources | `pages/AdminResources.jsx` | Resources add/edit/activate/deactivate |
| Users | `pages/AdminUsers.jsx` | Registered users dekhna |
| Reports | `pages/AdminReports.jsx` | Stats + resource utilisation chart + CSV export |

---

## 🧩 Frontend Components — Reusable Parts

| Component | File | Kaam |
|-----------|------|------|
| Layout | `components/Layout.jsx` | Sidebar + Topbar — har page ke around wrap hota hai |
| ProtectedRoute | `components/ProtectedRoute.jsx` | Check karta hai login hai ya nahi, nahi hai toh `/login` pe bhejta hai |
| StatusBadge | `components/StatusBadge.jsx` | Colored badge — "APPROVED" green, "PENDING" yellow, "REJECTED" red |
| StatsCard | `components/StatsCard.jsx` | Dashboard pe number dikhane wale cards |
| Modal | `components/Modal.jsx` | Popup dialog (approve/reject ke time comment likhne ke liye) |
| NotificationBell | `components/NotificationBell.jsx` | Top-right me bell icon, click pe notifications dropdown |

---

## 🔄 Frontend Hooks — Custom Logic

| Hook | File | Kaam |
|------|------|------|
| `useAuth()` | `hooks/useAuth.js` | Current user, login, logout, register functions deta hai |
| `useSocket()` | `hooks/useSocket.js` | Socket.io se connect karta hai (real-time ke liye) |
| `useNotifications()` | `hooks/useNotifications.js` | Notifications fetch karta hai + real-time listen karta hai |

---

## 🛣️ Backend API Routes — Kaunsi URL Kya Karti Hai

### Auth Routes (`/api/auth/`)
| Method | URL | Kaam |
|--------|-----|------|
| POST | `/register` | Naya user banana |
| POST | `/login` | Login karna → tokens milte hai |
| POST | `/refresh` | Access token expire ho gaya toh naya lena |
| POST | `/logout` | Logout — refresh token delete |
| GET | `/me` | Current logged-in user ki info |

### Event Routes (`/api/events/`)
| Method | URL | Kaam |
|--------|-----|------|
| GET | `/` | Saare events ki list |
| GET | `/:id` | Ek event ki detail + uski bookings |
| POST | `/` | Naya event banana (draft me) |
| PUT | `/:id` | Draft event edit karna |
| DELETE | `/:id` | Draft event delete karna |
| POST | `/:id/submit` | Draft → Pending (approval ke liye bhejdo) |
| POST | `/:id/approve` | Admin: Pending → Approved |
| POST | `/:id/reject` | Admin: Pending → Rejected |

### Resource Routes (`/api/resources/`)
| Method | URL | Kaam |
|--------|-----|------|
| GET | `/` | Saare resources ki list |
| GET | `/:id/availability` | Ek resource ka hourly availability grid |
| POST | `/` | Admin: Naya resource banana |
| PUT | `/:id` | Admin: Resource edit karna |
| PATCH | `/:id/toggle` | Admin: Active/Inactive toggle |

### Report Routes (`/api/reports/`) — Sirf Admin
| Method | URL | Kaam |
|--------|-----|------|
| GET | `/stats` | Dashboard stats (total events, users, resources) |
| GET | `/utilisation` | Resource utilisation percentage |
| GET | `/events/export` | CSV file download |

---

## 🔁 Backend Flow — Ek API Call Ka Poora Safar

Jab frontend se koi request aati hai, toh ye hota hai:

```
Frontend (React) → Axios POST /api/events
        ↓
Express Router (routes/event.routes.js)
  → Pehle auth middleware chalta hai (token check)
  → Phir rbac middleware (role check)  
  → Phir validator middleware (input validation)
        ↓
Controller (controllers/event.controller.js)
  → Business logic yahan hota hai
  → Model call karta hai database ke liye
        ↓
Model (models/event.model.js)
  → SQL query chalaata hai MySQL pe
        ↓
Response wapas jaata hai → Controller → Router → Frontend
```

Agar koi error aaye toh `errorHandler.js` middleware catch karta hai aur proper error message bhejta hai.

---

## ⏰ Cron Job — Auto Release

`server/index.js` me ek cron job set hai:

```javascript
// Har 5 minute me chalta hai
cron.schedule('*/5 * * * *', async () => {
  const released = await BookingModel.releaseExpired();
  // Jo bookings ka time nikal gaya hai, unka status 'released' kar do
});
```

Ye isliye hai ki agar ek event khatam ho gaya hai toh uske resources free ho jaayein doosron ke liye.

---

## 🚀 Project Kaise Run Karna Hai

### Prerequisites:
- Node.js installed hona chahiye
- MySQL 8+ installed aur running hona chahiye
- (Optional) Redis installed ho toh caching milegi

### Steps:

```bash
# 1. Database setup
mysql -u root -p < db/schema.sql    # Tables banao
mysql -u root -p < db/seed.sql      # Demo data daalo

# 2. Backend start karo
cd server
cp .env.example .env                # Environment variables set karo
npm install                         # Dependencies install karo
npm run dev                         # Server start → http://localhost:5000

# 3. Frontend start karo (naya terminal)
cd client
npm install
npm run dev                         # App start → http://localhost:5173
```

### Demo Login Credentials:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | Admin@123 |
| Faculty | priya.sharma@college.edu | Admin@123 |
| Student | aryan.kumar@college.edu | Admin@123 |

---

## 📌 Key Concepts Summary

1. **JWT Authentication** — Token-based login system, har request me token jaata hai
2. **RBAC (Role Based Access Control)** — Admin, Faculty, Student ke alag permissions
3. **State Machine** — Event ka status strict rules se change hota hai (draft→pending→approved)
4. **Row-Level Locking** — `SELECT ... FOR UPDATE` se double booking impossible hai
5. **Real-time Notifications** — Socket.io se bina refresh kiye updates milte hai
6. **Multi-channel Notifications** — DB + WebSocket + Email — teeno jagah jaata hai
7. **Cron Jobs** — Background me automatically expired bookings release hote hai
8. **Axios Interceptors** — Token auto-attach + auto-refresh hota hai frontend pe
9. **Protected Routes** — Login ke bina koi page accessible nahi hai
10. **Centralized Error Handling** — Ek jagah se saari errors handle hoti hai

---

*Ye file SCERMS project ka complete explanation hai. Agar koi doubt hai toh code files me comments bhi hai reference ke liye.*
