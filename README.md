# RailAssist

**Intelligent Indoor Railway Station Navigation and Passenger Assistance System**

A full-stack responsive web application built as a final-year diploma engineering project using React, Vite, Tailwind CSS, React Router, Leaflet/React Leaflet, Node.js, Express, MongoDB Atlas / Mongoose, Socket.IO, Axios, JWT, bcrypt, Lucide React, and a custom **A\* shortest-path algorithm**.

## Project Structure

```
RailAssist/
├── package.json         # Root convenience scripts
├── backend/             # Express + Mongoose + Socket.IO + A* API server
│   ├── .env.example
│   ├── .env
│   └── src/
│       ├── algorithms/astar.js
│       ├── config/env.js
│       ├── db/
│       │   ├── connection.js
│       │   ├── store.js
│       │   ├── seedData.js
│       │   └── seed.js
│       ├── middleware/
│       ├── models/      # All 12 Mongoose schemas
│       ├── routes/      # Passenger + RBAC-protected Admin REST APIs
│       ├── sockets/socketHandler.js
│       ├── app.js
│       └── server.js
└── frontend/            # React + Vite + Tailwind + Leaflet SPA
    ├── index.html
    └── src/
        ├── i18n/        # English, Hindi, Marathi
        ├── context/     # Auth, Station, Socket.IO
        ├── components/  # Navbar, Footer, AdminLayout, StationMap (Leaflet CRS.Simple)
        └── pages/
            ├── passenger/
            └── admin/
```

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Administrator** | `admin@railassist.in` | `Admin@123` |
| **Passenger** | `passenger@railassist.in` | `Passenger@123` |
| **Passenger (Marathi / Accessible)** | `meera@railassist.in` | `Meera@123` |

## Running Locally (Zero External Setup Required)

The backend ships with a clearly labeled **Demo Store** fallback when `MONGODB_URI` is empty or `DEMO_MODE=true`, so the full application (auth, A* routing, path blocking, emergency reporting, real-time Socket.IO alerts, and admin CRUD) runs immediately for live demonstration.

1. Start the backend server:
   ```powershell
   npm.cmd run dev:backend
   ```
   Backend runs at `http://localhost:5000` (health check: `/api/health`).

2. Start the frontend dev server (in a second terminal):
   ```powershell
   npm.cmd run dev:frontend
   ```
   Open `http://localhost:5173`.

## Connecting MongoDB Atlas

1. Create a free MongoDB Atlas cluster and copy the connection string.
2. Open `backend/.env` and set:
   ```env
   DEMO_MODE=false
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/railassist?retryWrites=true&w=majority
   JWT_SECRET=<your-long-random-secret>
   ```
3. Seed all 12 Mongoose collections:
   ```powershell
   npm.cmd run seed
   ```
4. Restart the backend. It automatically switches from Demo Store to MongoDB Atlas with no code changes.

## Real-World Limitations (Disclosed Honestly)

- **Train Information**: Displayed train schedules, delays, and countdowns are demonstration/sample data (`isSampleData: true`) because no authorized NTES/IRCTC live API key is configured.
- **Emergency Reports**: Reports are stored inside the RailAssist Admin Portal and broadcast to station admins. They are **not** automatically forwarded to external railway/police dispatch systems. For real emergencies in India, call **139** (Rail Madad) or **182** (RPF).
- **Indoor Positioning**: Indoor GPS is unreliable under station roofs, so RailAssist uses **QR checkpoint codes** (`RA-PUNE-ENT-01`, etc.) to pin the passenger's starting node accurately.
