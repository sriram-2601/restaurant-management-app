# Restaurant Ordering & Management App

A full-stack restaurant ordering, menu browsing, and staff/admin dashboard application built with React, Material UI, React Native (Expo), Express, and MongoDB.

## Features
- Role-based JWT authentication (Customer, Staff, Admin) + Google OAuth 2.0 (`passport-google-oauth20`)
- Menu browsing with category filters and persistent order cart (`Menu`, `OrderForm`)
- Staff order tracking (`pending` → `preparing` → `ready` → `delivered`) and Admin sales/stock management (`StaffDashboard`, `AdminDashboard`)
- React Native (Expo) mobile client in `mobile/` covering Menu, Order/Cart, Login + Google OAuth, Staff queue, and Admin inventory/stats
- REST API built with Express & Mongoose (`User`, `MenuItem`, `Order`, `Stock`) with automated `node:test` and React Testing Library suites

## Tech Stack
- **Web Frontend:** React 18, Material UI (`@mui/material`), React Router, Axios
- **Mobile App:** React Native, Expo SDK 52, React Navigation, AsyncStorage, Expo WebBrowser
- **Backend:** Node.js, Express, MongoDB (Mongoose), Passport (`passport-google-oauth20`), JWT, bcryptjs

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Set MONGO_URI, JWT_SECRET, and optional GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET in backend/.env
npm run seed
npm test
npm start
```

### 2. Web Frontend
```bash
cd frontend
npm install
npm test -- --watchAll=false
npm run build
npm start
```

### 3. Mobile App (Expo / React Native)
```bash
cd mobile
npm install
cp .env.example .env
# Set EXPO_PUBLIC_API_URL (e.g. http://10.0.2.2:5000 for Android emulator or your LAN IP)
npm test
npm start
```

## API Reference

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check and Google OAuth readiness |
| `POST` | `/api/auth/register` | Public | Register a user (`name`, `email`, `password`, `role`) |
| `POST` | `/api/auth/login` | Public | Login with email/password and receive JWT |
| `GET` | `/api/auth/google/status` | Public | Check whether Google OAuth credentials are configured |
| `GET` | `/api/auth/google` | Public | Start Google OAuth 2.0 flow (returns 503 if unconfigured) |
| `GET` | `/api/auth/google/callback` | Public | Google OAuth callback; redirects with JWT query params |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user profile |
| `GET` | `/api/menu` | Public | List available menu items |
| `GET` | `/api/menu/category/:category` | Public | Filter available menu items by category |
| `POST` | `/api/orders` | Customer JWT | Place an order (`items: [{ menuItem, quantity }]`) |
| `GET` | `/api/orders/my-orders` | Customer JWT | List orders belonging to the signed-in customer |
| `GET` | `/api/orders` | Staff / Admin JWT | List all orders |
| `PUT` | `/api/orders/:id/status` | Staff / Admin JWT | Update order status (`pending`, `preparing`, `ready`, `delivered`) |
| `GET` | `/api/admin/stats` | Admin JWT | Order counts, total revenue, items sold, and stock snapshot |
| `GET` | `/api/admin/stock` | Admin JWT | List all inventory stock items |
| `POST` | `/api/admin/stock` | Admin JWT | Create a new stock item |
| `PUT` | `/api/admin/stock/:id` | Admin JWT | Update stock item quantity |
