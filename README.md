# HireReady AI (SaaS) — Technical README

HireReady AI is a MERN-style web app that generates:
- Resume ATS scoring + improvement issues
- Interview question sets + answer hints
- Cover letters for a given job description
- Per-user session history
- Credit-limited “free plan” (5 AI calls/day) and paid “Pro” access via Razorpay

It uses:
- React (Frontend) + Vite
- Node.js + Express (Backend)
- MongoDB (Mongoose)
- Groq Llama model for AI generation
- Razorpay for payments
- Cloudinary for storing uploaded resume PDFs
- `pdf-parse` for extracting text from uploaded PDFs

---

## 1. How the system works (end-to-end)

### A) Authentication (JWT)
1. User registers: `POST /api/auth/register`
2. User logs in: `POST /api/auth/login`
3. Backend returns a JWT token
4. Frontend stores:
   - `token` in `localStorage`
   - `user` metadata in `localStorage` (name/email/plan/usage depending on endpoint)
5. Frontend sends JWT on every protected request via Axios interceptor:
   - `Authorization: Bearer <token>`

Backend middleware `protect`:
- Validates JWT signature
- Loads the user from MongoDB
- Attaches the user to `req.user`

### B) Credit-limited AI usage (Free plan)
Backend middleware `checkUsageLimit` runs **before** AI controllers:
1. For free users:
   - Allows up to `FREE_LIMIT = 5` AI calls per day
   - Resets the counter when 24 hours pass since `aiUsage.resetDate`
   - On limit breach returns `429` with a message
2. For Pro users:
   - Access is treated as “unlimited” if the user has a **paid Razorpay order**
   - This is done without requiring `users.plan` to be updated

### C) AI generation + per-user session persistence
Each AI route:
1. Calls Groq with a prompt that asks for strict JSON output
2. Parses the JSON response
3. Writes the result into MongoDB as a `Session` document:
   - `userId` ties the session to the logged-in user
4. Returns the parsed AI result to the frontend

History is loaded by querying sessions filtered by `userId`.

### D) PDF resume upload + parsing
Resume Analyzer supports PDF upload:
1. Frontend uploads the selected PDF directly to Cloudinary using an **unsigned upload preset**
2. Frontend calls:
   - `POST /api/ai/analyze-resume` with `resumePdfUrl` (Cloudinary `secure_url`)
3. Backend downloads the PDF from `resumePdfUrl`
4. Backend extracts text using `pdf-parse`
5. Backend sends extracted text to Groq to score and generate suggestions

### E) Payments (Razorpay) and “Pro” access
Pro is determined by whether the user has any Razorpay `Order` with `status: "paid"`.

Endpoints:
- `POST /api/payment/create-order`
  - Creates Razorpay order (amount fixed to ₹299/month)
  - Saves an `Order` document in MongoDB with status `created`
- `POST /api/payment/verify`
  - Verifies Razorpay signature
  - Updates the order to status `paid`
  - (Important) It does **not** automatically change `users.plan`
- `GET /api/payment/status`
  - Returns `isPro` based on paid orders

Frontend “Upgrade to Pro” button:
- Hides/disables itself when `isPro` is true.

---

## 2. Folder structure

The repo is organized into two primary apps:
- `Frontend/` (React UI)
- `Backend/` (Express API)

Key files:
- `Frontend/src/pages/*` (Landing/Login/Register/Dashboard)
- `Frontend/src/tabs/*` (Resume Analyzer / Interview / Cover Letter / History)
- `Frontend/src/components/UpgradeModal.jsx` (Razorpay checkout UI)
- `Frontend/src/api/axios.js` (Axios instance + JWT interceptor)
- `Backend/server.js` (Express app bootstrap)
- `Backend/routes/*` (Auth / AI / Payment routes)
- `Backend/controllers/*` (Actual request handlers)
- `Backend/middleware/*` (JWT protect + usage limiter)
- `Backend/models/*` (Mongoose models)

---

## 3. Environment variables

### Backend environment (`Backend/.env`)
Copy `Backend/.env.example` → `Backend/.env` and fill values:

- `PORT` (default 5000)
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL` (CORS origin, e.g. http://localhost:5173)
- `GROQ_API_KEY`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET` (not required for the main create/verify/status flows)

Notes:
- `usageLimiter` and AI routes require `JWT_SECRET` correctness
- Razorpay order creation requires Razorpay key/secret

### Frontend environment (`Frontend/.env`)
Create `Frontend/.env` from `Frontend/.env.example`:
- `VITE_CLOUDINARY_CLOUD_NAME`
- `VITE_CLOUDINARY_UPLOAD_PRESET`

Optional:
- `VITE_API_URL` (defaults to `http://localhost:5000/api` if not set in `Frontend/src/api/axios.js`)

---

## 4. Backend — technical details

### 4.1 Express bootstrap
`Backend/server.js`
includes:
- `helmet()` (security headers)
- `express-mongo-sanitize()` (NoSQL injection mitigation)
- `express-rate-limit()` for auth routes and global requests
- `express.json({ limit: '10kb' })`
- `cors()` configured with `CLIENT_URL`

Routes mounted:
- `/api/auth` → `authRoutes`
- `/api/ai` → `aiRoutes`
- `/api/payment` → `paymentRoutes`

Health check:
- `GET /api/health`

### 4.2 Models (MongoDB)

`User` (`Backend/models/User.js`)
- `name: string`
- `email: string` (unique)
- `password: string` (bcrypt hash)
- `plan: "free" | "pro"` (defaults to `"free"`)
- `aiUsage: { count: number, resetDate: Date }`

`Session` (`Backend/models/Session.js`)
- `userId: ObjectId` ref `User`
- `type: "resume" | "interview" | "cover-letter"`
- `role`, `company` (as applicable)
- Resume result fields:
  - `resumeScore`, `atsScore`
  - `issues: [{ text, type }]`
- Interview fields:
  - `questions: [{ question, hint }]`
- Cover letter:
  - `letter: string`

`Order` (`Backend/models/Order.js`)
- `userId`
- `razorpayOrderId`
- `razorpayPaymentId`
- `razorpaySignature`
- `amount` (paise)
- `status: "created" | "paid" | "failed"`

### 4.3 Authentication middleware
`Backend/middleware/authMiddleware.js`
1. Reads `Authorization` header and validates `Bearer <token>`
2. Verifies JWT using `JWT_SECRET`
3. Loads user and attaches to `req.user`

### 4.4 Usage limiter (5 free calls/day)
`Backend/middleware/usageLimiter.js`
Core behavior:
- For Pro-equivalent users:
  - `isPro` if `Order.exists({ userId, status: "paid" })`
- For free users:
  - If `aiUsage.count >= 5`:
    - Responds `429` with a message instructing upgrade
  - Otherwise:
    - Increments `aiUsage.count`
    - Resets when 24 hours elapsed since `aiUsage.resetDate`

### 4.5 AI controllers (Groq + JSON parsing)
`Backend/controllers/aiController.js`

Common mechanics:
- Uses Groq chat completions
- Prompt requests a strict JSON structure
- Cleans output from code fences (`````json```)
- `JSON.parse()` the cleaned response
- Saves results to `Session` with `userId`

Endpoints:

1) `POST /api/ai/analyze-resume`
Input (one of):
- `resumeText: string` (legacy support)
- `resumePdfUrl: string` (Cloudinary PDF secure_url)

Also requires:
- `role: string`

Behavior:
- If `resumePdfUrl` is provided:
  - downloads PDF
  - extracts text via `pdf-parse`
- Sends extracted text to Groq
- Stores a session of type `resume`
- Returns the parsed JSON output

2) `POST /api/ai/interview-questions`
Input:
- `role: string`
- `company?: string`

Behavior:
- Generates 10 questions with hints
- Stores session `type: "interview"`

3) `POST /api/ai/cover-letter`
Input:
- `jobDescription: string`
- `userName?: string` (optional)

Behavior:
- Generates letter and stores `type: "cover-letter"`

4) `GET /api/ai/history`
Returns up to 20 sessions:
- ordered by `createdAt` desc
- filtered by `userId = req.user._id`

### 4.6 Payments (Razorpay)
`Backend/controllers/paymentController.js`

1) `POST /api/payment/create-order`
Input:
- no body required
Auth:
- requires valid JWT

Behavior:
- Creates Razorpay order with:
  - fixed amount `29900` paise
  - currency `INR`
  - `receipt` kept within Razorpay limits (<= 40 chars)
- Saves an `Order` document with `status: "created"`
- Returns:
  - `orderId`, `amount`, `currency`, `keyId`

2) `POST /api/payment/verify`
Input:
- `razorpay_order_id`
- `razorpay_payment_id`
- `razorpay_signature`
Auth:
- requires valid JWT

Behavior:
- Validates signature via HMAC SHA256
- Finds the order in DB by `razorpayOrderId`
- Updates order:
  - sets `status: "paid"`
  - stores payment details

3) `GET /api/payment/status`
Auth:
- requires valid JWT

Behavior:
- returns `isPro`:
  - true if any paid Razorpay order exists for user
- also returns:
  - `plan` (from user document)
  - `aiUsage` (free counter)

---

## 5. Frontend — technical details

### 5.1 Axios JWT interceptor
`Frontend/src/api/axios.js`
- Sets `baseURL`
- Attaches `Authorization: Bearer token` from `localStorage`

### 5.2 Pages

`Landing.jsx`
- Marketing layout + pricing + features

`Login.jsx` / `Register.jsx`
- Styled forms using the glass theme
- On success:
  - save token/user to `localStorage`
  - navigate to `/dashboard`

`Dashboard.jsx`
- Sidebar tabs + main content rendering
- Loads user meta:
  - `GET /api/auth/me`
  - `GET /api/payment/status`
- Pro button logic:
  - shows “✅ Pro Active” button when purchased
  - otherwise shows “⚡ Upgrade to Pro”
- Mobile responsiveness:
  - sidebar becomes top layout and tabs become horizontal rail

### 5.3 Tabs / feature flows

`ResumeTab.jsx` (PDF upload)
- UI:
  - glass dashed PDF dropzone
- Upload:
  - direct Cloudinary upload using preset
  - sends `resumePdfUrl` to backend

`InterviewTab.jsx`
- form collects `role` + optional `company`
- calls `/api/ai/interview-questions`

`CoverLetterTab.jsx`
- collects job description (+ optional name)
- calls `/api/ai/cover-letter`

`HistoryTab.jsx`
- calls `/api/ai/history`
- renders sessions for current user only

### 5.4 Pro purchase modal
`UpgradeModal.jsx`
- Calls `POST /api/payment/create-order`
- Uses returned `orderId`, `keyId`, `amount` to open Razorpay checkout
- On successful handler:
  - calls `POST /api/payment/verify`
  - closes modal and refreshes pro status

---

## 6. UI/UX implementation notes

Modern glass styling is applied via inline styles in key components:
- blurred translucent panels
- gradient glow backgrounds
- consistent rounded borders

Responsiveness:
- primary breakpoints:
  - `< 900px` for dashboard layout changes
  - `< 768px` for form grid collapsing

---

## 7. How to run locally

### Backend
1. Open terminal:
   - `d:\\downlloads\\projects\\Projects\\hireready-ai\\Backend`
2. Install and start:
   - `npm install`
   - `cp .env.example .env` (if needed)
   - `npm run dev`

Backend listens on:
- `http://localhost:5000`

### Frontend
1. Open terminal:
   - `d:\\downlloads\\projects\\Projects\\hireready-ai\\Frontend`
2. Install and start:
   - `npm install`
   - `cp .env.example .env` (if needed)
   - `npm run dev`

Frontend listens on:
- `http://localhost:5173` (or next available port depending on your environment)

---

## 8. Important implementation notes / troubleshooting

1) Cloudinary PDF uploads
- Ensure your Cloudinary upload preset supports:
  - unsigned uploads
  - PDF files

2) Razorpay “receipt” length
- Razorpay validates receipt length (<= 40 chars).
- This repo enforces a short receipt format in `create-order`.

3) Pro determination
- Pro access is based on Razorpay paid orders (`Order.status === "paid"`)
- It does not depend solely on `users.plan` value.

---

## 9. What to extend next (optional)
- Add `/usage` endpoint for explicit “remaining credits” display
- Add a webhook handler (server-side) for payment confirmation
- Add better error boundaries + user-friendly messages
- Add upload file limits and PDF extraction fallback

