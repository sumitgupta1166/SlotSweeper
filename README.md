# SlotSwapper

**SlotSwapper** — a peer-to-peer time-slot swapping application (Full Stack assignment).  
Backend: Node.js + Express + MongoDB (Mongoose).  
Frontend: React (Vite) + Tailwind CSS.

---

## 🔎 Project overview

SlotSwapper allows users to create calendar events (slots), mark some as **SWAPPABLE**, and propose swaps with other users' swappable slots. Swap requests are handled with server-side verification and atomic swap logic using Mongoose transactions. Authentication uses JWT (Bearer token).

**Design choices**
- **Express + Mongoose** for rapid API development and flexible schemas.
- **JWT** (stateless) for authentication; token returned on login/signup and used in `Authorization` header.
- **Mongoose transactions** (recommended for MongoDB replica set) to ensure atomic owner swap on accept.
- **Joi** for request validation.
- **Tailwind CSS** + Vite for fast, responsive frontend.
- Custom sanitizers for Express v5 compatibility (no `xss-clean` / `express-mongo-sanitize` reassigning `req.query`).

---

## 📁 Repo layout (expected)

/backend
package.json
.env.sample
src/
app.js
server.js
constants.js
db/index.js
middlewares/
auth.middleware.js
error.middleware.js
sanitizer.middleware.js
xss.middleware.js
models/
user.model.js
event.model.js
swap.model.js
controllers/
auth.controller.js
event.controller.js
swap.controller.js
routes/
auth.routes.js
event.routes.js
swap.routes.js
utils/
ApiError.js
ApiResponse.js
asyncHandler.js
scripts/seed.js
postman_collection.json

/frontend
(vite + react app)
package.json
src/
App.jsx
main.jsx
context/AuthContext.jsx
services/api.js
pages/...
components/...
index.css
tailwind.config.cjs

yaml
Copy code

---

## ▶️ Quick start — Backend (local)

1. Clone repo (or create new repo and copy files).
2. Create `.env` by copying `.env.sample` and fill values.

Example `.env` (modify secrets):
```env
PORT=8000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.sbdry06.mongodb.net
DB_NAME=slotswapper
CORS_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=supersecret_access_key
ACCESS_TOKEN_EXPIRY=1h
BCRYPT_SALT_ROUNDS=10
NODE_ENV=development
Install dependencies and run:

bash
Copy code
cd backend
npm install
# optional - create sample data
npm run seed
# dev
npm run dev
# or production
npm start
Notes

If using Mongoose transactions locally, ensure your MongoDB supports transactions (replica set). For simple testing on standalone local MongoDB, transactions may be unavailable — the code uses sessions; you can remove or guard transactions for standalone use.

CORS_ORIGIN should match your frontend origin (e.g., http://localhost:5173 for Vite). Do not use * with credentials: true.

▶️ Quick start — Frontend (local)
Open new terminal:

bash
Copy code
cd frontend
npm install
# set Vite env (optional) in .env
# VITE_API_BASE=http://localhost:8000/api
npm run dev
Open http://localhost:5173 (or port printed by Vite).

🔌 API Endpoints
Base URL: http://localhost:8000/api

Method	Endpoint	Auth	Body / Query	Description
POST	/auth/signup	No	{name,email,password}	Create user, returns token
POST	/auth/login	No	{email,password}	Login, returns token
POST	/auth/logout	Yes	—	Logout endpoint (instructs client to remove token / can clear cookie)
GET	/events/my	Yes	—	Get all events for logged-in user
POST	/events	Yes	{title,startTime,endTime,status}	Create event (status: BUSY
PATCH	/events/:id	Yes	{title?,startTime?,endTime?,status?}	Update user's event
DELETE	/events/:id	Yes	—	Delete user's event
GET	/events/swappable	Yes	—	Returns other users' events with status SWAPPABLE
POST	/swap/swap-request	Yes	{mySlotId,theirSlotId}	Create swap request; sets both events to SWAP_PENDING
POST	/swap/swap-response/:requestId	Yes	`{accepted: true	false}`
GET	/swap/incoming	Yes	—	List incoming swap requests (for user)
GET	/swap/outgoing	Yes	—	List outgoing swap requests (for user)

Postman collection: backend/postman_collection.json (import into Postman)

✅ Example request (signup)
POST /api/auth/signup

json
Copy code
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "password123"
}
Response (success):

json
Copy code
{
  "statusCode": 201,
  "data": { "user": { "_id": "...", "name": "Alice", "email": "alice@example.com" }, "token": "..." },
  "message": "User created",
  "success": true
}
🔒 Auth details
Token returned on signup/login must be sent in header for protected routes:

makefile
Copy code
Authorization: Bearer <token>
Your frontend AuthContext stores token in localStorage (change if you prefer HttpOnly cookies).

🧩 Assumptions & implementation notes
A user can only create/modify/delete their own events.

Swapping a slot exchanges the owner field on two Event documents.

Swap flow is guarded by status checks:

To create swap: both events must be SWAPPABLE.

On create: both events change to SWAP_PENDING.

On accept: owners swapped, both set to BUSY, SwapRequest set to ACCEPTED.

On reject: both set back to SWAPPABLE, SwapRequest set to REJECTED.

Database: MongoDB (Mongoose). For atomicity we use transactions — ensure your MongoDB supports transactions (replica set). For local testing you can run single-node replica set or remove transaction usage.

Input validation: Joi schemas (server-side). Frontend performs basic validation as well.

🛠 Challenges & decisions (what I encountered and why)
Express 5 compatibility: Some middleware libraries (express-mongo-sanitize, xss-clean) tried to assign to req.query (read-only getter in Express v5) causing runtime crashes. I replaced them with small custom middlewares that sanitize req.body and req.headers only — this preserves security while remaining compatible.

CORS: For local dev with Vite, CORS_ORIGIN is set to http://localhost:5173. Avoid * with credentials: true.

Transactions: Atomic swap acceptance was implemented using Mongoose sessions. If using standalone local MongoDB, transactions may be unavailable; either configure single-node replica set or handle fallback to avoid production inconsistencies.

🧪 Tests & Postman
Postman collection is included at backend/postman_collection.json. Import it into Postman and run through flows:

Signup two users (Alice/Bob).

Create events, mark some as SWAPPABLE.

From Alice: GET /events/swappable and POST /swap/swap-request.

From Bob: GET /swap/incoming and POST /swap/swap-response/:id accept/reject.

Verify owners updated in GET /events/my.

📦 Deployment & Docker (optional)
You can dockerize backend and frontend. Example docker-compose.yml should include:

mongo service (replica set recommended)

backend service (Node)

frontend service (Vite build/serve)

(If you want, I can provide a full Dockerfile + docker-compose.yml.)

🧾 How to publish repo on GitHub (commands)
Run these from repo root (you must have git installed; gh CLI optional):

bash
Copy code
# Create local repo
git init
git add .
git commit -m "Initial commit - SlotSwapper full stack"

# Create remote repo using GitHub website OR using gh CLI:
# Option A: using gh (GitHub CLI)
gh repo create slotswapper --public --source=. --remote=origin

# Option B: manually create repo on GitHub and then:
git remote add origin https://github.com/<your-username>/slotswapper.git
git branch -M main
git push -u origin main