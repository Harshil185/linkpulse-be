<p align="center">
  <img src="./public/banner.png" alt="LinkPulse API Banner" width="720" />
</p>

# LinkPulse — URL Shortener & Click Analytics API

A lightweight, production-structured REST API built with **Node.js, Express, TypeScript, Zod, and MongoDB Atlas**.

- **Live API Docs (Swagger):** `https://linkpulse-be.onrender.com/docs`
- **Health Endpoint:** `https://linkpulse-be.onrender.com/health`

*(Note: Hosted on Render's free tier — the first request after inactivity may take ~30–50 seconds to cold-start.)*

## Features
- Short link generation using Node's `crypto` module (`base64url`) with optional custom aliases and reserved-path protection
- Automatic link expiration using MongoDB **TTL indexes** (`expireAfterSeconds: 0`) plus `410 Gone` handling
- Atomic click counting (`$inc`) and bounded click history (`$slice: -20`) storing timestamp, user-agent, and referer
- Strict request validation with **Zod** and centralized JSON error handling (`400`, `404`, `409`, `410`, `500`)
- Interactive **OpenAPI 3.0 / Swagger UI** served at `/docs`

## Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | API uptime and MongoDB connection state |
| `POST` | `/api/links` | Create a short URL (supports `customAlias` and `expiresInHours`) |
| `GET` | `/:shortCode` | Redirect (`302`) to original URL and record click |
| `GET` | `/api/links/:shortCode/stats` | View total clicks, expiry status, and last 20 clicks |

## Local Setup

```bash
git clone [https://github.com/Harshil185/linkpulse-be.git](https://github.com/Harshil185/linkpulse-be.git)
cd linkpulse-be
npm install
cp .env.example .env
# Add your MongoDB Atlas MONGO_URI in .env
npm run dev
