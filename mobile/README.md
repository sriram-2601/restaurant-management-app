# Restaurant Mobile App (Expo / React Native)

Mobile client for the Restaurant Ordering & Management App.

## Screens
- **MenuScreen**: Browse menu items and filter by category; add items to cart.
- **OrderScreen**: Adjust cart quantities, submit orders, and inspect past customer orders.
- **LoginScreen**: Email/password login & registration plus Google OAuth 2.0 via `expo-web-browser` / `expo-linking`.
- **StaffScreen**: View incoming orders and advance status (`preparing` → `ready` → `delivered`).
- **AdminScreen**: View sales stats and current stock inventory.

## Setup
```bash
npm install
cp .env.example .env
npm test
npm start
```
