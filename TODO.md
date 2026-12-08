# Restaurant App Development TODO

## Project Structure
- [x] Create backend/ directory
- [x] Create frontend/ directory
- [x] Create mobile/ directory

## Backend Setup
- [x] Initialize Node.js project in backend/ (npm init)
- [x] Install dependencies: express, mongoose, passport, passport-google-oauth20, passport-local, bcryptjs, jsonwebtoken, cors, dotenv
- [x] Set up MongoDB connection (local or Atlas)
- [x] Create models: User (customer/staff/admin), MenuItem, Order, Stock
- [x] Set up authentication: Google OAuth for customers, local strategy for staff/admin
- [x] Create API routes: /api/menu (GET), /api/orders (POST for customers, GET for staff/admin), /api/admin/stats (GET)
- [x] Implement middleware for auth and role checks
- [x] Set up server.js with Express app

## Frontend Setup (Web)
- [x] Create React app in frontend/ (npx create-react-app frontend)
- [x] Install dependencies: axios, react-router-dom, @mui/material (or similar for UI)
- [x] Create components: Menu, OrderForm, Login, Dashboard (for staff/admin)
- [x] Implement Google login integration
- [x] Connect to backend APIs for menu display and ordering

## Mobile Setup
- [ ] Set up React Native in mobile/ (npx react-native init mobile)
- [ ] Install dependencies: axios, @react-navigation/native, etc.
- [ ] Create similar components as frontend for mobile app
- [ ] Implement Google login for mobile

## Database and Testing
- [x] Seed database with sample menu items (Indian, Continental, Chinese, Veg, Non-Veg)
- [ ] Test backend APIs with Postman or similar
- [ ] Test frontend integration
- [ ] Test mobile app (if possible)

## Deployment and Final Touches
- [x] Ensure no online payments integrated as per requirements
- [x] Add error handling and validation
- [ ] Document APIs and setup instructions
