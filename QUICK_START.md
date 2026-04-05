# MOOC DBMS - Quick Start Guide

## Project Structure

```
mooc-dbms/
├── src/                    # React frontend
├── server/                 # Node.js/Express backend (email service)
├── package.json           # Frontend dependencies
└── server/package.json    # Backend dependencies
```

## Prerequisites

- Node.js (v16+)
- npm or bun

## Quick Start

### 1. Clone and Install Dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
cd ..
```

### 2. Start Frontend (Terminal 1)

```bash
npm run dev
```

Frontend runs on: **http://localhost:8080**

### 3. Start Backend (Terminal 2)

```bash
cd server
npm run dev
```

Backend runs on: **http://localhost:3001**

## Features

✅ **Student Registration** - Create student accounts with form validation
✅ **Course Management** - Browse and enroll in available courses
✅ **Admin Dashboard** - Manage courses, students, and enrollments
✅ **Progress Tracking** - Track course completion and student progress
✅ **Role-Based Access** - Separate student and admin interfaces  


## Architecture

```
┌─────────────────────────────────────────────┐
│         Frontend (React + Vite)             │
│      http://localhost:8080                  │
│  - StudentRegister                          │
│  - StudentDashboard                         │
│  - AdminDashboard                           │
└─────────────────────────────────────────────┘
                      ↓
          ┌─────────────────────────┐
          │  Client-Side State      │
          │  (Zustand + localStorage)│
          └─────────────────────────┘
                      ↓
┌─────────────────────────────────────────────┐
│      Backend (Node.js + Express)            │
│       http://localhost:3001                 │
│  - Health check endpoint                    │
└─────────────────────────────────────────────┘
```

## File Structure

### Frontend
```
src/
├── pages/
│   ├── Index.tsx              # Home page
│   ├── StudentLogin.tsx       # Student login
│   ├── StudentRegister.tsx    # Student registration
│   ├── StudentDashboard.tsx   # Student dashboard
│   ├── AdminLogin.tsx         # Admin login
│   └── AdminDashboard.tsx     # Admin dashboard
├── components/
│   ├── AdminSidebar.tsx       # Admin navigation
│   └── ui/                    # UI components
├── stores/
│   └── useStore.ts           # Zustand store (state management)
└── services/
    └── emailAPI.ts           # Email API client (removed)
```

### Backend
```
server/
├── src/
│   ├── index.ts              # Server entry point
│   └── (email-related files removed)
├── package.json
└── tsconfig.json
```

## Build for Production

### Frontend
```bash
npm run build
npm run preview
```

### Backend
```bash
cd server
npm run build
npm start
```

## Environment Variables

### Backend (`server/.env`)
```
PORT=3001
```

## Troubleshooting

### Backend not connecting?
- Ensure backend is running on port 3001
- Test: `curl http://localhost:3001/health`
- Check terminal for error messages

### Frontend showing blank page?
- Clear browser cache
- Restart development server with `npm run dev`
- Check browser console for errors

## Support

- 📖 Check README.md for more information
- 💬 Create an issue in the repository
