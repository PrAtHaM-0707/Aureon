# Aureon - Full-Stack E-Commerce Platform

A modern, production-ready full-stack sneaker e-commerce platform built with **React**, **TypeScript**, **Node.js**, **Express**, **MongoDB**, and **Upstash Redis**. Features JWT + Google OAuth (`social-auth-kit`) authentication, product catalog with ratings & reviews, persistent cart & wishlist, multi-address management, Razorpay USD checkout, and an admin dashboard.

---

## Features

### Customer Features
- **Authentication:** Email/password signup & login with Zod validation, plus **Google Sign-In** (`social-auth-kit`).
- **Product Catalog:** Browse 80+ sneakers with category, brand, price, and search filtering.
- **Ratings & Reviews:** Verified logged-in users can rate (1–5 stars) and review products; logged-out users can read reviews.
- **Persistent Cart & Wishlist:** Synced with MongoDB across sessions, hard refreshes, and devices.
- **Account Dashboard:**
  - **Profile:** Manage name, mobile number, gender, and account deletion (with confirmation modal).
  - **Saved Addresses:** Store up to 3 addresses (Indian states dropdown, Home/Work tags, Default address selection).
  - **Orders:** Paginated order history with full item breakdowns, shipping address, and payment details.
  - **Wishlist:** Dedicated wishlist management page.
- **Checkout & Payments:** Auto-fills default address with a left-to-right saved-address slider, Razorpay USD checkout, payment verification loader, and success/failure/cancelled status screens.

### Admin Features
- **Dashboard:** Sales analytics and overview charts (Recharts).
- **Product, Order & User Management:** Full CRUD for products, order status updates, and user management.

### Engineering & DevOps
- **Security:** Helmet, CORS, rate limiting, Zod request validation, bcryptjs password hashing, server-side order total & item verification.
- **Performance:** Upstash Redis caching for product queries.
- **Health Checks:** `GET /health` and `GET /api/health`.
- **Testing & CI/CD:** Vitest + Supertest + React Testing Library, with GitHub Actions (`.github/workflows/ci.yml`).
- **Docker:** Production `Dockerfile`s for backend & frontend (Nginx) + `docker-compose.yml`.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, ShadCN UI, Radix UI, React Router, React Query, React Hook Form, Zod, Axios, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, MongoDB (Mongoose), Redis (Upstash / ioredis), JWT, bcryptjs, `social-auth-kit`, Razorpay, Helmet, CORS, Rate Limiting, Winston
- **Testing & CI:** Vitest, Supertest, React Testing Library, GitHub Actions, Docker

---

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Upstash Redis (or local Redis)
- Razorpay account
- Google Cloud OAuth Client ID (for Google Sign-In)

### 1. Install Dependencies
```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Environment Variables

**`frontend/.env`**
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

**`backend/.env`**
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
REDIS_URL=your_upstash_redis_url
JWT_SECRET=your_very_strong_jwt_secret
CLIENT_ORIGIN=http://localhost:8080
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 3. Run Locally
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```
- **Frontend:** `http://localhost:8080`
- **Backend API:** `http://localhost:5000/api`
- **Health Check:** `http://localhost:5000/health`

### 4. Run Tests
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

### 5. Run with Docker
```bash
docker compose up --build
```
