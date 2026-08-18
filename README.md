# SmartQ — Real-Time Queue Management System

> **Book your token. Track your queue. Arrive when it's your turn.**

SmartQ is a web-based digital queue management system that replaces physical
queues with digital tokens.

Users can book a token, track their live queue position, check estimated
waiting time, receive notifications, and check in using a QR code.

## ✨ Features

### 👤 Customer
- Register & Login
- Select branch and service
- Book dynamic token
- Track live queue position
- Estimated waiting time
- QR check-in
- Cancel token
- Token history
- Notifications

### 👨‍💼 Staff
- View active queue
- Call next token
- Start/complete service
- Skip customers
- Pause/resume queue

### 👑 Admin
- Manage branches, services and counters
- Manage staff
- Monitor queues
- View analytics and reports

## 🔄 How It Works

```text
Login
 ↓
Select Branch & Service
 ↓
Book Token
 ↓
Track Queue
 ↓
QR Check-in
 ↓
Token Called
 ↓
Service Completed
```
## 📂 Folder Structure

```text
SmartQ/
├── backend/
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── seed/
│       └── seedData.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── public/
│   └── package.json
│
├── screenshots/
├── README.md
└── .gitignore
## ⏱️ Waiting Time

```text
Estimated Wait =
People Ahead × Average Service Time
```

## ⚡ Real-Time Updates

SmartQ uses **Socket.io** to update queue information in real time without
requiring manual page refreshes.

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT
- **Real-Time:** Socket.io
- **QR:** QR Code

## 🚀 Run Locally

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🎯 Use Cases

- 🎓 Colleges
- 🏥 Hospitals
- 🏦 Banks
- 💇 Salons
- 🏛️ Government Offices

## 📌 Project Status

**SmartQ is currently under active development.**

The system is designed around three roles:

```text
Customer ↔ Staff ↔ Admin
```

## 👩‍💻 Author

**Ankita Gupta**  
B.Tech — Computer Science / Data Science

> **Less waiting. Better service. Smarter queues.**
