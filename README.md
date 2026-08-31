# 🚗 Instant Mechanic - Live Operations Dashboard

[![Next.js](https://img.shields.io/badge/Next.js-14_App_Router-black?logo=next.js)](https://nextjs.org/)
[![Express.js](https://img.shields.io/badge/Express-TypeScript-blue?logo=express)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![Socket.io](https://img.shields.io/badge/Socket.io-WebSockets-010101?logo=socket.io)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

An enterprise-grade **Live Vehicle Service Operations Dashboard** built for **Instant Mechanic**. Designed for operations teams to monitor live dispatching, fleet mechanics, booking status transitions, revenue analytics, and customer growth in real-time.

---

## 🌟 Demo & Deployment Links

- **Live Frontend (Vercel):** [https://instant-mechanic-dashboard.vercel.app](https://instant-mechanic-dashboard.vercel.app)
- **Live Backend API (AWS EC2):** [http://ec2-13-58-210-44.us-east-2.compute.amazonaws.com:5000/api](http://ec2-13-58-210-44.us-east-2.compute.amazonaws.com:5000/api)
- **WebSocket Gateway:** `ws://ec2-13-58-210-44.us-east-2.compute.amazonaws.com:5000`
- **GitHub Repository:** [https://github.com/Nidhi200501/instant-mechanic-dashboard.git](https://github.com/Nidhi200501/instant-mechanic-dashboard.git)

---

## 🏗️ System Architecture & Data Flow

```
┌────────────────────────────────────────────────────────┐
│                   Next.js 14 Frontend                  │
│  (App Router, Tailwind CSS, shadcn/ui, Recharts)       │
└───────────▲────────────────────────────────┬───────────┘
            │                                │
     WebSocket Events                   REST API
  (booking:status_updated)          (Axios / TanStack)
            │                                │
┌───────────┴────────────────────────────────▼───────────┐
│               Node.js / Express Server                 │
│         (TypeScript, Socket.io, Zod Validator)         │
└──────────────────────────┬─────────────────────────────┘
                           │
                      Prisma ORM
                           │
┌──────────────────────────▼─────────────────────────────┐
│                 PostgreSQL / SQLite                    │
│     (560+ Bookings, 60+ Customers, 25 Mechanics)       │
└────────────────────────────────────────────────────────┘
```

---

## 🎯 Key Technical & Architectural Decisions

1. **Next.js 14 App Router + TanStack Query:** Chosen for modern server rendering capability, clean layout structure, and instant client-side cache invalidation on WebSocket events.
2. **Express + TypeScript + Socket.io Server:** Decoupled backend architecture separating REST endpoints from WebSocket event broadcasting. Provides high concurrency and real-time streaming capability.
3. **Prisma ORM + Database Seeding:** Strongly-typed database interactions with seamless migrations. Zero-config SQLite support locally with immediate 1-click switchability to PostgreSQL (Supabase/Neon) for production.
4. **Live Traffic Simulator Service:** Built-in backend simulation service (`POST /api/simulator/toggle`) that automatically cycles random booking statuses (`PENDING` -> `ASSIGNED` -> `ON_THE_WAY` -> `IN_PROGRESS` -> `COMPLETED`) every 10 seconds to allow reviewers to inspect live WebSocket behavior without manual DB edits.
5. **Fallback Polling:** High-resiliency hook (`useLiveOperations`) that falls back to 10-second REST polling automatically if WebSockets connection drops.

---

## ⚡ Features Implemented

- 📊 **Real-time Operations Engine:** Instant WebSockets notifications via Sonner Toast alerts ("Booking #IM-2026-0042 updated to IN_PROGRESS").
- 📈 **KPI & Analytics Dashboard:**
  - 4 KPI Metric Cards (Total Revenue, Total Bookings, Today's Bookings, Active Mechanics).
  - Recharts Revenue & Booking Volume Area Chart (14-day trends).
  - Recharts Status Breakdown Donut Chart.
- 🗃️ **Advanced Paginated Data Table:**
  - Search across Customer Name, Phone, Vehicle Make/Model, Reg Number, and Mechanic.
  - Status Filter Tabs (All, Pending, In Progress, Completed, Cancelled).
  - Pagination (Page X of Y) and manual status change quick-action dropdown.
- 👨‍🔧 **Fleet Mechanics Panel:** Active mechanics grid displaying ratings, completed jobs, coordinates, phone, and current active assigned booking.
- 🎮 **Live Traffic Simulator:** Navbar toggle button to start/pause automatic status progression.

---

## 🛠️ Local Development Setup

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### 1. Clone Repository & Install Dependencies
```bash
git clone https://github.com/utkarsh/instant-mechanic-dashboard.git
cd instant-mechanic-dashboard
```

### 2. Setup Backend & Seed Database
```bash
cd backend
npm install

# Setup environment file
cp .env.example .env

# Push schema and seed database with 560+ bookings, 60 customers, 25 mechanics
npx prisma db push
npx ts-node prisma/seed.ts

# Start backend server (Runs on http://localhost:5000)
npm run dev
```

### 3. Setup Frontend App
In a new terminal window:
```bash
cd frontend
npm install

# Start Next.js development server (Runs on http://localhost:3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
DATABASE_URL="file:./dev.db" # or postgresql://user:pass@host:5432/dbname
CORS_ORIGIN="http://localhost:3000"
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

## 🚀 Deployment Guide

### Frontend Deployment (Vercel)
1. Push codebase to GitHub.
2. Import `frontend/` directory into Vercel.
3. Configure environment variable: `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL` pointing to your EC2 backend IP.
4. Deploy!

### Backend Deployment (AWS EC2 + PM2 + Nginx)
1. Launch an Ubuntu 22.04 LTS instance on AWS EC2 Free Tier.
2. Install Node.js, Git, Nginx, and PM2:
   ```bash
   sudo apt update && sudo apt install -y nodejs npm nginx
   sudo npm install -g pm2 ts-node
   ```
3. Clone repository and run migrations & seed on EC2:
   ```bash
   cd backend
   npm install
   npx prisma db push && npx ts-node prisma/seed.ts
   pm2 start npm --name "instant-mechanic-backend" -- run start
   ```
4. Configure Nginx reverse proxy with WebSocket support in `/etc/nginx/sites-available/default`:
   ```nginx
   location /api {
       proxy_pass http://localhost:5000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
   }
   location /socket.io {
       proxy_pass http://localhost:5000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection "Upgrade";
   }
   ```
5. Restart Nginx: `sudo systemctl restart nginx`.

---

## 🤖 AI Usage & Engineering Transparency

In accordance with Section 6 & Section 9 of the assignment instructions, AI tools were utilized as an engineering multiplier:

- **AI Tools Used:** Claude 3.5 Sonnet, Cursor AI, and v0.dev.
- **AI-Generated Modules:**
  - Initial Prisma schema design (`schema.prisma`) and `@faker-js/faker` seed script logic.
  - Express controller boilerplate and Zod input validation schemas.
  - Recharts chart configuration boilerplate for Next.js.
- **Manual Engineering & Custom Improvements Made:**
  - Implemented the custom **Live Traffic Simulator Service** (`simulator.service.ts`) to enable interactive evaluation.
  - Designed the **`useLiveOperations` custom React hook** combining Socket.io event handling with TanStack Query cache invalidation and Sonner toast notifications.
  - Tuned Prisma database queries to perform efficient aggregation (`_sum`, `groupBy`, pagination) over 560+ seed records.
  - Polished high-density dark mode SaaS UI with responsive Tailwind grids, connection badges, and loading skeletons.
