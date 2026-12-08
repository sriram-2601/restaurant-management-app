# Restaurant Ordering & Management App

A full-stack restaurant ordering, menu browsing, and staff/admin dashboard web application built with React, Material UI, Express, and MongoDB.

## Features
- Role-based JWT authentication (Customer, Staff, Admin)
- Menu browsing and order placement (`Menu`, `OrderForm`)
- Staff order tracking and Admin inventory/stats dashboards (`StaffDashboard`, `AdminDashboard`)
- REST API built with Express & Mongoose (`User`, `MenuItem`, `Order`, `Stock`)

## Tech Stack
- **Frontend:** React 18, Material UI (`@mui/material`), React Router, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Set MONGO_URI and JWT_SECRET in backend/.env
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
```
