# 🔧 MaintainPro — Preventive Maintenance Dashboard

A full-stack enterprise-grade Preventive Maintenance Dashboard featuring:
- 🎨 **Dark Glassmorphism UI** with animated charts
- 📊 **6 Tabs**: Overview, Equipment, Maintenance, Frequency, Technician, AI Predictions
- 🤖 **AI/ML Predictions** via logistic regression on sensor data
- 🔍 **Real-time Filtering** with multi-select sidebar
- 📥 **CSV Export**, drill-down tables, and notifications

---

## 🏗️ Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Frontend   | React 18 + Vite               |
| State      | Zustand + React Query         |
| Charts     | Recharts                      |
| Icons      | Lucide React                  |
| Backend    | Node.js + Express 4           |
| Database   | MongoDB + Mongoose            |
| ML Model   | Logistic Regression (pure JS) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Setup Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env if needed (default: mongodb://localhost:27017/maintenance_db)
```

### 2. Seed the Database

```bash
cd backend
npm run seed
# ✅ Seeds 10,000 maintenance records with ML predictions
```

### 3. Start Backend

```bash
cd backend
npm run dev
# 🚀 Runs on http://localhost:5000
```

### 4. Setup & Start Frontend

```bash
cd frontend
npm install
npm run dev
# 🌐 Opens on http://localhost:3000
```

---

## 📡 API Endpoints

| Method | Endpoint              | Description                        |
|--------|-----------------------|------------------------------------|
| GET    | `/api/summary`        | KPIs + chart aggregations          |
| GET    | `/api/data`           | Paginated maintenance records      |
| GET    | `/api/data/export`    | CSV export                         |
| GET    | `/api/filters`        | Available filter options           |
| GET    | `/api/equipment`      | Equipment-wise stats               |
| GET    | `/api/technicians`    | Technician performance             |
| GET    | `/api/predictions`    | ML predictions + 6-month forecast  |
| GET    | `/api/health`         | Health check                       |

### Query Parameters (all endpoints)

```
year=2024,2025
month=1,2,3
status=Completed,Overdue
technician=Rahul+Sharma
frequency=Monthly,Weekly
maintenanceType=TWF,HDF
equipment=Machine+L-1
page=1&limit=50
search=machine
```

---

## 🤖 ML Model

Uses **Logistic Regression** implemented in pure JavaScript:
- **Features**: Air Temperature, Process Temperature, RPM, Torque, Tool Wear
- **Output**: Failure probability (0–1) + Risk Level (Low/Medium/High)
- **Formula**: `P = sigmoid(W₀ + W₁·T_air + W₂·T_proc + W₃·RPM + W₄·Torque + W₅·Wear)`

---

## 📊 Data Model

```js
{
  equipmentId, equipmentName, equipmentType,  // "L-00001", "Machine L-1", "L"
  maintenanceType,  // TWF | HDF | PWF | OSF | RNF | Routine
  scheduledDate, completionDate,
  frequency,    // Daily | Weekly | Monthly | Quarterly | Yearly
  technician, status, cost, remarks,
  airTemperature, processTemperature, rotationalSpeed, torque, toolWear,
  failureProbability, riskLevel  // ML predictions
}
```

---

## 🗂️ Project Structure

```
maintenance-dashboard/
├── backend/
│   ├── src/
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API routes
│   │   ├── controllers/     # Business logic + aggregations
│   │   ├── services/        # ML predictor
│   │   └── middleware/      # Error handler
│   └── scripts/
│       └── seedData.js      # DB seeder (10k records)
└── frontend/
    └── src/
        ├── pages/           # 6 page components
        ├── components/
        │   ├── layout/      # Sidebar, Header, TabNav
        │   ├── charts/      # All chart components
        │   ├── kpi/         # KPI cards
        │   └── tables/      # Drill-down table
        ├── hooks/           # React Query data hooks
        ├── store/           # Zustand state
        └── api/             # Axios client
```
