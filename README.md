# SmartQ — Real-Time Queue & Service Management System

> **A Web-Based Digital Queue Management System with Dynamic Predictive Waiting-Time Estimation**

SmartQ replaces physical standing queues with a digital token-based workflow, offering real-time position tracking, dynamic AI wait time estimations, QR arrival check-ins, staff counter control dashboards, public TV display screens, and admin analytics.

---

## 🚀 How to Open & Run in VS Code

### Step 1: Open in VS Code
Open VS Code, press `Ctrl + Shift + P` (or `Cmd + Shift + P` on Mac), select **File: Open Folder**, and choose:
```bash
c:\Users\Ankita Gupta\OneDrive\Desktop\SmartQ
```
Or run in terminal:
```bash
cd "c:\Users\Ankita Gupta\OneDrive\Desktop\SmartQ"
code .
```

---

### Step 2: Start Backend Server (Express + Socket.io)
Open a terminal in VS Code (`Ctrl + ~`) and execute:
```bash
cd backend
npm start
```
*Backend will run at: `http://localhost:5000`*

---

### Step 3: Start Frontend App (React + Vite)
Open a **second** terminal tab in VS Code and execute:
```bash
cd frontend
npm run dev
```
*Frontend will run at: `http://localhost:3000`*

---

## 🔑 Quick Demo Credentials & Roles

SmartQ includes pre-populated sample data for College Administration, Hospitals, and Banks out-of-the-box. You can use the top **Live Portal Switcher** bar or sign in with:

| Role | Email | Password | Access & Features |
|---|---|---|---|
| **Student / Customer** | `student@smartq.com` | `user123` | Book digital tokens, view live queue position & wait time, QR check-in, turn notifications |
| **Staff Operator** | `staff1@smartq.com` | `staff123` | Call Next Customer, Start/Complete Service, Skip, Recall, Pause Queue |
| **Administrator** | `admin@smartq.com` | `admin123` | Branch/Service/Counter CRUD, staff assignments, peak hours analytics & CSV export |
| **Public TV Board** | *(No login needed)* | N/A | Digital signage for waiting halls with Web Speech audio voice callout simulator |

---

## 🛠️ Project Structure

```text
SmartQ/
├── backend/
│   ├── server.js              # Express app + Socket.io server
│   ├── config/db.js           # Dual MongoDB + In-Memory Fallback store
│   ├── controllers/           # Auth, Branch, Token, Queue, Analytics
│   ├── models/                # User, Branch, Service, Counter, Token, Feedback
│   ├── services/              # Prediction engine & Socket.io broadcasters
│   └── seed/seedData.js       # Initial sample dataset
└── frontend/
    ├── src/
    │   ├── components/        # Navbar, RoleSelector, TokenCard, QrModal, AudioAnnouncer
    │   ├── context/           # AuthContext, SocketContext, NotificationContext
    │   ├── pages/             # Home, Login, BookToken, CustomerDashboard, StaffDashboard, AdminDashboard, TvDisplayBoard
    │   └── App.jsx            # Router & main application wrapper
```
