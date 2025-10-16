# SP Perceptron Server

Backend API for a Hydroponic Expert System powered by a Perceptron (single-layer neural network) built with Node.js, Express, Prisma (MySQL), JSON Web Tokens (JWT), and TensorFlow.js. It manages users, symptoms (gejala), diseases (penyakit), training data, model configuration, and prediction history.

> Note: Many response messages are in Indonesian to match the existing codebase.

## Highlights

- Authentication and account lifecycle
  - Register (email verification), login (JWT), password reset via email
- Role and status management for users
- CRUD for diseases (penyakit) and symptoms (gejala)
- Perceptron configuration and accuracy tracking
- Training data import from Excel (.xlsx) and management
- Model training (softmax) and prediction using TensorFlow.js
- Prediction history with user and disease relations

## Tech Stack

- Runtime: Node.js (ES Modules)
- Framework: Express
- ORM: Prisma (MySQL)
- Auth: JSON Web Token (JWT)
- ML: TensorFlow.js (@tensorflow/tfjs)
- Uploads: Multer, Excel parsing via ExcelJS
- Email: Nodemailer (Gmail service by default)

## Project Structure

```
index.mjs                 # App entrypoint (Express server, routes, middleware)
routes/                   # Route modules per feature (auth, users, gejala, penyakit, config, training, perceptron, history)
utils/                    # Auth, email, and auth middleware helpers
prisma/                   # Prisma schema and migrations
resources/TrainingDataTemplate.xlsx # Excel template for training data
```

## Prerequisites

- Node.js 18 LTS or newer (recommended for ESM and tfjs compatibility)
- MySQL 8.x (or compatible) database instance
- npm 9+ (bundled with Node 18+)

## Setup

1. Install dependencies

```powershell
npm install
```

2. Configure environment

Create a `.env` file at the project root with the following variables:

```env
# Server
PORT=3000
SESSION_SECRET=replace-with-a-strong-random-string
JWT_SECRET=replace-with-a-strong-random-string

# Database (MySQL)
# Format: mysql://USER:PASS@HOST:PORT/DBNAME
DATABASE_URL="mysql://user:password@localhost:3306/sp_perceptron"

# Email (Nodemailer)
# The current transport uses Gmail service. For Gmail, use an App Password.
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM="Hydroponic Expert <your-email@gmail.com>"

# CORS
# Default origin in code is http://localhost:5173 (edit in index.mjs if needed)
```

3. Initialize database schema with Prisma

```powershell
npm run migrate
```

4. (Optional) Inspect your DB data

```powershell
npx prisma studio
```

5. Start the server

- Development with live-reload (requires nodemon):

```powershell
npm i -D nodemon
npm start
```

- Or run directly with Node:

```powershell
node index.mjs
```

The server listens on PORT (default 3000). CORS is allowed for `http://localhost:5173` by default.

## Data Model (Prisma)

- tb_users: id, nama_lengkap, email, password, level (Administrator|User), status (Aktif|Belum Aktif), timestamps
- tb_penyakit: id, nama_penyakit, keterangan_penyakit, solusi
- tb_gejala: id, nama_gejala, bobot_awal (Decimal), pertanyaan_gejala
- tb_training: id, training_data (Json), target (penyakit id)
- tb_config: id, nama_config (unique), value, update_at
- tb_history: id, user_id -> tb_users, testing_data (Json), result_id -> tb_penyakit, created_at

### Perceptron Configuration (tb_config)

Training expects these configuration names in `tb_config.nama_config`:

- Epochs
- Batch Size
- SGD Learning Rate
- Koefisien Regularizer L2
- Accuracy (updated by training)

Example values you can insert for initial experiments:

- Epochs: 50
- Batch Size: 8
- SGD Learning Rate: 0.1
- Koefisien Regularizer L2: 0.01
- Accuracy: 0

## Authentication

- Obtain a JWT via `POST /auth/login`.
- Provide that token in every protected request using the `Authorization` header.
- Important: The middleware expects the raw token string (not the `Bearer` scheme). Example:

```
Authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## API Overview

Base URL: `http://localhost:<PORT>` (default `http://localhost:3000`)

Most routes are protected and require the `Authorization` header with your JWT, unless noted.

### Auth `/auth` (public)

- POST `/auth/register` — Body: { nama_lengkap, email, password } → sends verification email; returns `["Email Berhasil Dikirim", userId]`
- POST `/auth/login` — Body: { email, password } → returns `{ accessToken, user }`
- POST `/auth/activate` — Body: { email } → sends activation link; returns `["Email Berhasil Dikirim", userId]`
- PUT `/auth/activate` — Body: { urlId, id } → activates account if `urlId` matches the server session
- POST `/auth/reset-password` — Body: { email } → sends password reset link
- PUT `/auth/reset-password` — Body: { urlId, id, password } → updates password if `urlId` matches the server session

Notes:

- Email transport is configured for Gmail via environment variables in `utils/Email.mjs`.
- The activation/reset flow stores `urlId` in the server-side session; ensure session storage is configured appropriately in production.

### Users `/users` (protected)

- GET `/users/` — List users
- GET `/users/user/:id` — Get user by id
- PUT `/users/user/:id` — Body: { level, status } → Update user
- DELETE `/users/user/:id` — Delete user (also deletes related history)

### Diseases (Penyakit) `/penyakit` (protected)

- GET `/penyakit/` — List diseases
- GET `/penyakit/:id` — Get by id
- POST `/penyakit/` — Upsert Body: { id, nama_penyakit, keterangan_penyakit, solusi }
- PUT `/penyakit/:id` — Body: { nama_penyakit, keterangan_penyakit, solusi }
- DELETE `/penyakit/:id` — Delete by id

### Symptoms (Gejala) `/gejala` (protected)

- GET `/gejala/` — List symptoms
- GET `/gejala/:id` — Get by id
- POST `/gejala/` — Upsert Body: { id, nama_gejala, bobot_awal, pertanyaan_gejala, keterangan_gejala }
- PUT `/gejala/:id` — Body: { nama_gejala, bobot_awal, pertanyaan_gejala, keterangan_gejala }
- DELETE `/gejala/:id` — Delete by id

Note: If your database schema does not include `keterangan_gejala`, align your schema and code accordingly.

### Config `/config` (protected)

- GET `/config/` — List config entries
- PUT `/config/:id` — Body: { value } → Update a config value by id

### Training Data `/training` (protected)

- GET `/training/` — List training rows (newest first)
- GET `/training/download` — Download the Excel template bundled in `resources/TrainingDataTemplate.xlsx`
- POST `/training/` — Upload Excel file (`multipart/form-data` with field `file`); first sheet is read, expecting:
  - Column A: `training_data` as a comma-separated list of numbers
  - Column B: `target` disease id (must exist in `tb_penyakit`)
- DELETE `/training/` — Delete all training rows

### Perceptron `/perceptron` (protected)

- GET `/perceptron/train` — Trains the model using current config, symptoms (weights), and training data; updates `tb_config (nama_config = "Accuracy")`
- POST `/perceptron/predict` — Body: { user_id, testing_data }
  - `testing_data` is a comma-separated string of numbers matching the number of symptoms
  - The server multiplies inputs by `bobot_awal` weights, predicts via the trained model, stores a history row, and also appends a training row with the same data/target

### History `/history` (protected)

- GET `/history/` — List all prediction history (includes related `user` and `result` objects)
- GET `/history/user/:id` — List history by user id
- GET `/history/:id` — Get history entry by id

## Error Handling

- 400 Bad Request — Missing or invalid input (e.g., "Data Diperlukan", "Tipe Data Salah!")
- 401 Unauthorized — Missing/invalid token, inactive status, or invalid session URL id
- 404 Not Found — Record not found or unknown route ("Rute Tidak Ditemukan")
- 409 Conflict — Duplicate email on register
- 500 Internal Server Error — Server or email errors

## Security Notes

- JWT secret (`JWT_SECRET`) and session secret (`SESSION_SECRET`) should be strong, random strings.
- Cookies are configured as `secure: false` by default for local development. In production, set `secure: true` and configure CORS/Origin accordingly.
- The `Authorization` header must contain the raw JWT token (no `Bearer ` prefix).

## Development Tips

- Update allowed CORS origins in `index.mjs` under the `cors` middleware.
- If you change the Prisma schema, re-run migrations and regenerate the client.
- Prisma Decimal fields are coerced to numbers in code with unary `+`. Ensure your data fits expected ranges.

## License

ISC

---

If you need a fuller, example-driven API reference (Postman collection or OpenAPI), let me know and I can add it.
