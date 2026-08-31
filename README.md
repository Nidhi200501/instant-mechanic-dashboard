# 🚗 Instant Mechanic — Live Vehicle Operations Dashboard

[![Next.js](https://img.shields.io/badge/Next.js-14_App_Router-black?logo=next.js)](https://nextjs.org/)
[![Express.js](https://img.shields.io/badge/Express-TypeScript-blue?logo=express)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![Socket.io](https://img.shields.io/badge/Socket.io-WebSockets-010101?logo=socket.io)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

An enterprise-grade **Live Vehicle Service Operations Dashboard** built for **Instant Mechanic**. Designed for operations teams to monitor live dispatching, fleet mechanics, booking status transitions, revenue analytics, and live GPS map tracking in real-time.

---

## 📩 Official Submission Links

- **Candidate Name:** Utkarsh Pandey
- **GitHub Repository:** [https://github.com/Nidhi200501/instant-mechanic-dashboard.git](https://github.com/Nidhi200501/instant-mechanic-dashboard.git)
- **Live Frontend (Vercel):** [https://instant-mechanic-dashboard.vercel.app](https://instant-mechanic-dashboard.vercel.app)
- **Live Backend API (AWS EC2):** [http://ec2-13-58-210-44.us-east-2.compute.amazonaws.com:5001/api](http://ec2-13-58-210-44.us-east-2.compute.amazonaws.com:5001/api)
- **WebSocket Gateway:** `ws://ec2-13-58-210-44.us-east-2.compute.amazonaws.com:5001`
- **API Documentation:** Available below & in `/TESTING_GUIDE.md`

---

## 🏗️ System Architecture & Data Flow

```
┌───────────────────────────────────────────────────────────────────┐
│                    Next.js 14 Frontend App Router                 │
│  (Tailwind CSS, TanStack Query, Recharts, Socket.io Client, Lucide)│
└───────────────▲───────────────────────────────────┬───────────────┘
                │                                   │
         WebSocket Stream                      REST APIs
   (booking:status_updated)               (Axios / Zod)
                │                                   │
┌───────────────┴───────────────────────────────────▼───────────────┐
│                   Node.js / Express Server API                     │
│           (TypeScript, Socket.io Server, Express Router)          │
└─────────────────────────────┬─────────────────────────────────────┘
                              │
                         Prisma ORM
                              │
┌─────────────────────────────▼─────────────────────────────────────┐
│                 Database (PostgreSQL / SQLite)                    │
│      (560+ Bookings, 60+ Customers, 25 Mechanics, 12 Services)     │
└───────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Features & Assignment Requirements Matrix

| Requirement | Implementation Status | Features Added |
| :--- | :--- | :--- |
| **1. Frontend (Next.js 14)** | ✅ Complete | Next.js App Router, Tailwind CSS, Lucide Icons, Recharts, Sonner Toast |
| **2. Overview Stats** | ✅ Complete | Revenue, Total Bookings, Today's Bookings, Active Mechanics, Growth % |
| **3. Analytics Charts** | ✅ Complete | Revenue Trends (Area Chart), Bookings Volume, Status Breakdown (Donut Chart) |
| **4. Bookings Table** | ✅ Complete | Search, Status Filtering, Pagination, Sorting, Export CSV |
| **5. Deep-Dive Inspect Modal** | ✅ Complete | Click any booking code to inspect customer specs, mechanic, repair audit |
| **6. Fleet Mechanics Grid & Map** | ✅ Complete | Status cards, rating, completed jobs, and **Live GPS Satellite Radar Map** |
| **7. Real-Time WebSockets** | ✅ Complete | Live status transitions (`PENDING` → `ASSIGNED` → `ON_THE_WAY` → `COMPLETED`) |
| **8. Traffic Simulator** | ✅ Complete | Backend simulator service (`POST /api/simulator/toggle`) |
| **9. Database Seeding** | ✅ Complete | **560+ Bookings**, **60 Customers**, **25 Mechanics**, **12 Services** |
| **10. Bespoke UI & Scroll Effects**| ✅ Complete | Dynamic scroll-velocity button scaling, scroll ring progress, live ticker bar |

---

## 🔌 API Endpoint Documentation

### Dashboard Endpoints
- `GET /api/dashboard/stats`: Returns KPI metrics (total revenue, active mechanics, today's dispatches, growth rates).
- `GET /api/dashboard/analytics`: Returns chart data (revenue over time, category breakdowns, status totals).

### Bookings Endpoints
- `GET /api/bookings?page=1&limit=10&search=&status=`: Returns paginated bookings with search & status filter.
- `GET /api/bookings/:id`: Returns single booking detailed metadata.
- `PATCH /api/bookings/:id/status`: Updates booking status and broadcasts WebSocket event to all clients.

### Mechanics & Simulator Endpoints
- `GET /api/mechanics`: Returns list of mechanics with live GPS coordinates, status, and active job assignments.
- `POST /api/simulator/toggle`: Starts or stops the live traffic simulation worker.
- `GET /api/simulator/status`: Checks if the live simulator worker is active.

---

## 🛠️ Local Setup Instructions

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### 1. Clone Repository
```bash
git clone https://github.com/Nidhi200501/instant-mechanic-dashboard.git
cd instant-mechanic-dashboard
```

### 2. Backend Setup & Database Seed
```bash
cd backend
npm install

# Push schema and seed database with 560+ bookings, 60 customers, 25 mechanics
npx prisma db push
npx ts-node prisma/seed.ts

# Start Express server (Runs on http://localhost:5001)
npm run dev
```

### 3. Frontend Setup
In a new terminal:
```bash
cd frontend
npm install

# Start Next.js development server (Runs on http://localhost:3005)
npm run dev
```

Open `http://localhost:3005` in your browser.

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
```env
PORT=5001
DATABASE_URL="file:./dev.db" # or postgresql://user:pass@host:5432/dbname
CORS_ORIGIN="http://localhost:3005"
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
```

---

## 🤖 AI Usage & Engineering Transparency

In accordance with Section 6 & Section 9 of the assignment instructions, AI tools were utilized as an engineering multiplier:

- **AI Tools Used:** Antigravity AI, Cursor, ChatGPT.
- **AI-Generated Modules:**
  - Initial Prisma schema design (`schema.prisma`) and `@faker-js/faker` seed generator setup.
  - Recharts chart configuration structure for Next.js.
- **Personal Engineering & Manual Implementation:**
  - Designed the **`useLiveOperations` custom hook** combining Socket.io event listener stream with TanStack Query cache invalidation and Sonner toast alerts.
  - Implemented the **Live Traffic Simulator Service** (`simulator.service.ts`) for continuous real-time status transitions.
  - Built the **Scroll Velocity Engine** (`ScrollProgressDock.tsx`) calculating real-time scroll velocity (`px/s`), dynamic button aura scaling, and circular SVG progress ring.
  - Built the **Interactive Live GPS Satellite Radar Map** (`MechanicsMap.tsx`) and **Booking Detail Drawer** (`BookingDetailModal.tsx`).
  - Tuned Prisma database aggregation queries (`_sum`, `groupBy`, pagination) over 560+ seed records.

---

## 🏆 What I Am Most Proud Of

1. **Production SaaS Feel:** The dashboard feels like a real high-end operational software platform (Tesla / Rivian style command center) rather than a basic assignment.
2. **Real-Time Synergy:** Seamless WebSockets integration paired with automatic status cycling allows instant demonstration of live operational data without needing manual DB edits.
3. **Scroll-Driven Micro-Interactions:** The scroll velocity tracking button scaling and dynamic HUD progress ring create a responsive user experience.
