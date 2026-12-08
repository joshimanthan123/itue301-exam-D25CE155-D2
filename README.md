# MediSlot – Clinic Appointment Booking System

**CHARUSAT ITUE301: Advanced Web Development Frameworks – Open-Book Practical Examination (B.Tech Semester 5, AY 2026–27) – Set B**

**Student:** Manthan Joshi (`D25CE155`, Batch `D2`)

MediSlot is a full-stack clinic appointment booking and consultation management web application built with React, Vite, Express.js, Node.js, and MongoDB (Mongoose). It supports Patient, Doctor, and Admin roles with JWT authentication, server-side fee calculation, double-booking prevention, `node-cache` response caching, and asynchronous `EventEmitter` SMS reminder processing.

---

## Technology Stack

- **Frontend:** React 18, Vite 6, React Router DOM v6
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose (collections: `User`, `Doctor`, `Appointment`)
- **Authentication & Security:** JWT (`jsonwebtoken`, 1-hour expiry), `bcrypt` password hashing
- **Caching:** `node-cache` (`stdTTL: 60`)
- **Background Processing:** Node.js `EventEmitter`
- **API Testing:** Postman / Thunder Client

---

## Project Folder Structure

```text
itue301-exam-D25CE155-D2/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── scripts/
│   │   ├── seedDoctors.js
│   │   └── seedUsers.js
│   ├── utils/
│   │   └── cache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── README.md
└── .gitignore
```

---

## Features and User Roles

1. **Patient**
   - Register and log in via JWT authentication (role is always forced to `patient` on registration).
   - Browse doctors and book `in-person` (100% fee) or `video` (80% fee, rounded to nearest rupee) appointments across 8 allowed morning slots (`09:00`–`12:30`).
   - View appointments on `/my-appointments` with `DD/MM/YYYY` formatting, status badges, `VIDEO` tags, and dual client-side filters (Status + Visit Type).
   - Cancel `booked` appointments (freeing the slot for rebooking).
   - Automatic logout and redirect to `/` on HTTP `401`.

2. **Doctor**
   - Access lazy-loaded `/doctor` (`DoctorPanel`).
   - Toggle doctor availability (`PATCH /api/v1/doctors/:id`), automatically invalidating the `doctors:all` cache.
   - Advance appointment statuses strictly forward (`booked` → `checked-in` → `in-consultation` → `completed`).

3. **Admin**
   - Supported in `User` schema role enum and appointment listing access (`GET /api/v1/appointments`).

---

## Installation and Startup

### 1. MongoDB Configuration
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/medislot` (or provide a MongoDB Atlas URI in `backend/.env`).

### 2. Environment Variable Setup
Copy the `.env.example` files before starting:

**`backend/.env`:**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret
```

**`frontend/.env`:**
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Backend Installation & Startup
```bash
cd backend
npm install
npm run seed          # Seeds 4 doctors (1 unavailable)
node scripts/seedUsers.js   # Seeds sample patient & doctor accounts
npm start             # Starts Express server on http://localhost:5000
```

### 4. Frontend Installation & Startup
```bash
cd frontend
npm install
npm run dev           # Starts Vite dev server on http://localhost:5173
```

---

## API Endpoint Documentation

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new patient (hashes password with bcrypt, forces role `patient`) |
| `POST` | `/auth/login` | Public | Authenticate user and return 1-hour JWT |
| `GET` | `/doctors` | Public | List all doctors (cached via `node-cache` with `X-Cache: MISS/HIT`) |
| `PATCH` | `/doctors/:id` | Doctor | Update doctor details/availability and invalidate `doctors:all` cache |
| `POST` | `/appointments` | Patient | Validate & book appointment, calculate fee server-side, emit `appointment-booked` |
| `GET` | `/appointments/my` | Patient | Retrieve logged-in patient's appointments sorted by `date: -1` |
| `GET` | `/appointments` | Doctor / Admin | Retrieve all clinic appointments for Doctor Panel |
| `PATCH` | `/appointments/:id/cancel` | Owner only | Cancel a `booked` appointment and return updated record |
| `PATCH` | `/appointments/:id/status` | Doctor | Advance status forward (`booked` → `checked-in` → `in-consultation` → `completed`) |

---

## Sample Test Accounts

Created via `backend/scripts/seedUsers.js`:

| Role | Email | Password |
|---|---|---|
| Patient | `patient@medislot.com` | `Patient@123` |
| Doctor | `doctor@medislot.com` | `Doctor@123` |
| Admin | `admin@medislot.com` | `Admin@123` |

---

## Richardson Maturity Model

**Level 2 (HTTP Verbs & Status Codes over Resource URIs)**

MediSlot exposes resource-oriented endpoints (`/doctors`, `/appointments`, `/appointments/:id/cancel`) using standard HTTP methods (`GET`, `POST`, `PATCH`) and semantically accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not implement HATEOAS hypermedia links required for Level 3.

---

## Lazy Loading Bundle Size Evidence (`npm run build`)

Measured using `vite build` in `frontend/`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzipped Main JS | Separate `DoctorPanel` Chunk |
|---|---|---|---|
| **Before Lazy Loading** (static import) | `185.48 kB` | `59.45 kB` | None (bundled in main) |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `182.87 kB` | `59.23 kB` | `DoctorPanel-kT9vmx2V.js` (`3.98 kB` / `1.40 kB` gzip) |

---

## Cache MISS / HIT Performance Measurements

Measured against `GET /api/v1/doctors` (`node-cache`, `stdTTL: 60`, key `doctors:all`):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| Run 1 | `30.87 ms` | `4.81 ms` |
| Run 2 | `7.99 ms` | `4.30 ms` |
| Run 3 | `8.98 ms` | `4.23 ms` |
| **Average** | **`15.95 ms`** | **`4.45 ms`** |

Cache hits are ~3.6× faster on average because `node-cache` serves the doctor list directly from in-memory RAM instead of executing a MongoDB query and network round-trip.

---

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

If MediSlot runs three backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (invalidating `doctors:all` on one instance leaves stale data on the other two), and an in-process `EventEmitter` only notifies listeners within the instance that handled the request (losing events if that instance restarts). Additionally, concurrent requests hitting different instances can pass application-level slot-clash checks simultaneously and double-book the same slot. To scale safely, replace `node-cache` with a shared distributed cache like **Redis**, replace the in-process `EventEmitter` with a durable message broker/queue (e.g., **RabbitMQ**, **BullMQ/Redis**, or **Kafka**), enforce slot uniqueness at the database level using a **partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != "cancelled"`) or **MongoDB transactions**, and keep all backend instances completely **stateless**.

---

## Observed Asynchronous Event & Middleware Logs

```text
[REMINDER] start | 2026-12-08T08:20:05.656Z | Sending SMS reminder for MS1796718005647188 (Dr. Aarav Mehta, 2026-12-20, 10:00)
[POST] [/api/v1/appointments] [201] [24.49 ms]
...
[REMINDER] done | 2026-12-08T08:20:07.658Z | SMS reminder sent for MS1796718005647188
```

The `POST /api/v1/appointments` HTTP `201` response is logged immediately (`24.49 ms`), while `[REMINDER] done` completes asynchronously 2 seconds later.
