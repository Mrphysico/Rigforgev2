# RigForge

An online shop for PC parts in India, with a custom PC builder.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS (`client/`)
- **Backend:** Node.js, Express, TypeScript, MongoDB with Mongoose (`server/`)

## Prerequisites

- Node.js 20+ and npm
- MongoDB (local instance or MongoDB Atlas URI)

## Setup

1. **Install dependencies** from the project root:

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Create `server/.env` from `server/.env.example` and fill in your own values:

   ```bash
   cp server/.env.example server/.env
   ```

   Variables in `server/.env`:
   - `PORT` — API server port (default: `5000`)
   - `MONGO_URI` — MongoDB connection string
   - `JWT_SECRET` — Secret key for authentication tokens (used in upcoming tasks)
   - `NODE_ENV` — `development` or `production`

## Running the App

### Development

Runs both the Express API server (`http://localhost:5000`) and the Vite dev server (`http://localhost:5173`):

```bash
npm run dev
```

The Vite dev server proxies `/api/*` requests to `http://localhost:5000`.

### Production Build & Start

Build both `server` and `client`:

```bash
npm run build
```

Set `NODE_ENV=production` and a valid `MONGO_URI` in `server/.env`, then start the server:

```bash
npm start
```

> In `production` mode, the server requires a valid `MONGO_URI` and exits if the database connection fails. In `development` mode, it logs a warning and continues running even without a database connection.

## Health Check

- `GET /api/health` returns:

  ```json
  {
    "status": "ONLINE",
    "database": "connected"
  }
  ```

  (`database` is `"disconnected"` when MongoDB is not connected.)
