# MyPHR — Public Health Record Management System

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.19-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_6-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

A full-stack digital health record management platform built for **patients, doctors, and administrators**. MyPHR supports digital Health IDs, structured e-prescriptions, appointment booking and approvals, secure doctor–patient messaging, system analytics, CSV exports, and audit logging.

---

## Table of Contents

- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Storage Mode](#storage-mode)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Demo Credentials](#demo-credentials)
- [API Reference](#api-reference)
- [Verification](#verification)
- [Project Team](#project-team)
- [License](#license)

---

## Key Features

### Patient Portal
- Self-registration with personal details, Aadhaar number, blood group, address, medical history, and emergency contact (auto-generates a unique Health ID such as `PHR-2026-XXXXXX`)
- Dashboard with Digital Health ID Card, KPIs, recent prescriptions, upcoming appointments, and allergy alerts
- View and print detailed digital prescriptions (doctor name & specialty, patient age & blood group, complaints, diagnosis, medicines with dosage/frequency/duration/instructions, advice, and follow-up date)
- Update profile, medical history, emergency contact, and password
- Book consultations or submit prescription renewal requests
- Secure messaging with doctors

### Doctor Portal
- Search and look up patients by Health ID, name, Aadhaar, email, mobile, or blood group
- View complete patient dossiers (vitals, allergies, chronic conditions, and past prescriptions)
- Issue structured digital prescriptions with dynamic complaints and medicines lists
- Manage appointment schedules and approve, complete, or cancel consultation and refill requests
- Communicate securely with patients

### Admin Console
- System KPIs (patients, doctors, prescriptions, appointments) and active storage mode indicator
- Blood group distribution and top recorded diagnosis analytics
- Manage patients (search, inspect, delete) and doctors (list, register, delete)
- System-wide appointment monitoring
- Prescription CSV report export and full security audit log viewer

### Security & Reliability
- Passwords hashed with `bcryptjs`
- JWT authentication supporting both `httpOnly` cookies and `Authorization: Bearer` headers
- Role-based access control (RBAC) on both Express API routes and React Router pages
- React `ErrorBoundary`, dedicated 404/error page, and toast notifications

---

## Architecture

```mermaid
flowchart LR
    Client["React + Vite Frontend<br/>(client/)"] -->|"/api/* (Cookie / Bearer JWT)"| API["Express.js API Server<br/>(app.js)"]
    API --> Auth["JWT & RBAC Middleware<br/>(middleware/auth.js)"]
    Auth --> Controllers["Controllers & Routes"]
    Controllers --> Store["Storage Abstraction<br/>(services/store.js)"]
    Store -->|"DATABASE configured"| Mongo["MongoDB (Mongoose)"]
    Store -->|"Zero-config fallback"| Local["Local JSON Store<br/>(./data/local-db.json)"]
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, React Router 6, Vite 5, Tailwind CSS 3, Axios, Lucide React |
| **Backend** | Node.js (≥ 18), Express 4, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `validator` |
| **Database** | MongoDB with Mongoose 6 (plus persistent local JSON fallback) |

---

## Project Structure

```text
MyPHR/
├── app.js                  # Express app entry point & static frontend serving
├── config.env.example      # Example environment configuration
├── config/
│   ├── db.js               # MongoDB connection & local JSON fallback setup
│   └── seed.js             # Seeds initial demo records when database is empty
├── controllers/            # Request handlers (auth, register, patient, doctor, admin)
├── middleware/             # JWT authentication, RBAC guards & error handlers
├── models/                 # Mongoose schemas (patient, doctor, admin, prescription, appointment, message, auditLog)
├── routes/                 # Express route definitions
├── scripts/
│   └── smoke-test.js       # End-to-end API verification smoke tests
├── services/
│   └── store.js            # Unified data access layer (MongoDB / local JSON)
├── utils/
│   └── helpers.js          # Shared formatting & utility helpers
└── client/                 # React + Vite + Tailwind CSS frontend
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── api/            # Axios API client
        ├── components/     # Reusable UI, layout, modal, route guard & prescription print view
        ├── context/        # Auth & Toast contexts
        └── pages/          # Public, Patient, Doctor & Admin pages
```

---

## Storage Mode

MyPHR uses **Mongoose schemas** in `models/` for MongoDB:
- If `DATABASE` in `config.env` points to a running local MongoDB instance or MongoDB Atlas URI, it connects directly to MongoDB.
- If `DATABASE` is empty or unreachable, it automatically falls back to a **persistent local JSON database** at `./data/local-db.json` and seeds realistic demo data on first startup.

> The `./data/` directory is excluded from Git so local runtime data is never committed.

---

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm (bundled with Node.js)
- *(Optional)* MongoDB local server or MongoDB Atlas URI

### 1. Install Dependencies
```bash
npm install
npm run install:client
```

### 2. Build Frontend & Run on One Server (`http://localhost:5000`)
```bash
npm run build
npm start
```

### 3. Optional — Development Mode with Hot Reload
Start the backend (port `5000`):
```bash
npm run dev
```

In a second terminal, start the Vite dev server (port `5173`, proxying `/api` to `http://localhost:5000`):
```bash
npm run client
```

---

## Environment Variables

Copy `config.env.example` to `config.env` to customize settings (never commit `config.env`):

```env
PORT=5000
NODE_ENV=development
SECRET_KEY=replace_with_a_strong_random_secret
DATABASE=
CLIENT_ORIGIN=http://localhost:5173
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Runtime mode (`development` / `production`) | `development` |
| `SECRET_KEY` | Secret used to sign JWT tokens | Dev fallback secret |
| `DATABASE` | MongoDB connection URI (leave empty for local JSON store) | *(empty)* |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins | `http://localhost:5173,http://localhost:5000` |

---

## Demo Credentials

The login page includes one-click **Auto-Fill** buttons for each role.

| Role | Login ID / Email | Password | Name |
| --- | --- | --- | --- |
| **Patient** | `PHR-2026-100001` *(or `rohan.patil@example.com`)* | `patient123` | Rohan V Patil |
| **Doctor** | `dr.mehta@myphr.in` *(or `DOC-2026-1001`)* | `doctor123` | Dr. Arjun K Mehta (General Medicine) |
| **Doctor** | `dr.sharma@myphr.in` *(or `DOC-2026-1002`)* | `doctor123` | Dr. Priya Sharma (Cardiology) |
| **Admin** | `admin@myphr.in` | `admin123` | System Administrator |

---

## API Reference

| Area | Method | Endpoint | Access |
| --- | --- | --- | --- |
| **Health** | `GET` | `/api/health` | Public |
| **Auth** | `POST` | `/api/auth/login` | Public |
| | `POST` | `/api/register/patient` | Public |
| | `GET` | `/api/auth/me` | Authenticated |
| | `PUT` | `/api/auth/password` | Authenticated |
| | `POST` / `GET` | `/api/logout` | Public |
| **Patient** | `GET` | `/api/patient/dashboard` | Patient |
| | `GET` / `PUT` | `/api/patient/profile` | Patient |
| | `GET` | `/api/patient/prescriptions` | Patient |
| | `GET` | `/api/patient/prescriptions/:id` | Patient |
| | `GET` | `/api/patient/doctors` | Patient |
| | `GET` / `POST` | `/api/patient/appointments` | Patient |
| | `PATCH` | `/api/patient/appointments/:id/cancel` | Patient |
| | `GET` / `POST` | `/api/patient/messages` | Patient |
| | `PATCH` | `/api/patient/messages/:id/read` | Patient |
| **Doctor** | `GET` | `/api/doctor/dashboard` | Doctor |
| | `GET` / `PUT` | `/api/doctor/profile` | Doctor |
| | `GET` | `/api/doctor/patients` | Doctor |
| | `GET` | `/api/doctor/patients/:id` | Doctor |
| | `GET` / `POST` | `/api/doctor/prescriptions` | Doctor |
| | `GET` | `/api/doctor/prescriptions/:id` | Doctor |
| | `GET` | `/api/doctor/appointments` | Doctor |
| | `PATCH` | `/api/doctor/appointments/:id` | Doctor |
| | `GET` / `POST` | `/api/doctor/messages` | Doctor |
| | `PATCH` | `/api/doctor/messages/:id/read` | Doctor |
| **Admin** | `GET` | `/api/admin/dashboard` | Admin |
| | `GET` | `/api/admin/patients` | Admin |
| | `DELETE` | `/api/admin/patients/:id` | Admin |
| | `GET` / `POST` | `/api/admin/doctors` | Admin |
| | `DELETE` | `/api/admin/doctors/:id` | Admin |
| | `GET` | `/api/admin/prescriptions` | Admin |
| | `GET` | `/api/admin/appointments` | Admin |
| | `GET` | `/api/admin/logs` | Admin |

---

## Verification

With the server running on `http://localhost:5000`, run the API smoke test suite:

```bash
npm test
```

You can also target another base URL using `TEST_BASE_URL`:

```bash
TEST_BASE_URL=http://localhost:5000 npm test
```

---

## Project Team

- **Kushagra Ashok Dwivedi** (`23BHI10153`)
- **Nishant Majumdar** (`23BHI10076`)
- **Gauri Gupta** (`23BHI10001`)
- **Aditi** (`23BHI10121`)
- **Sujal Gupta** (`23BHI10071`)

---

## License

This project is licensed under the MIT License — see the [licence](licence) file for details.
