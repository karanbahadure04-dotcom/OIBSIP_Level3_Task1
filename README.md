# 🍕 SliceCraft — Production-Grade Pizza Delivery & Inventory Platform

A full-stack, production-grade Pizza Ordering and Automated Inventory Management Platform featuring separate **Customer** and **Admin** portals, **4-Step Custom Pizza Builder**, **Real-Time Order Tracking** via WebSockets, **Razorpay (Test Mode)** payment integration, and **Automated Low-Stock Email Notifications** powered by `node-cron`.

---

## 🚀 How to Run in VS Code

### Option 1: One-Command Startup (Recommended)
Open a terminal in the root folder (`pizza-delivery-app`) and run:
```bash
npm run dev
```
*(This uses `concurrently` to start both the Express backend on port `5000` and the Vite React frontend on port `5173` simultaneously!)*

Or on Windows, simply double-click or run:
```cmd
run.bat
```

---

### Option 2: Running in Two Separate VS Code Terminals

#### Terminal 1 — Backend (Express + WebSockets + node-cron)
```bash
cd server
npm start
```
> Server runs on: **`http://localhost:5000`**

#### Terminal 2 — Frontend (React + Vite)
```bash
cd client
npm run dev
```
> Open your browser at: **`http://localhost:5173`**

---

## 🔑 Pre-Seeded Accounts

### 👑 Administrator Account (Staff Only)
- **Email:** `admin@slicecraft.com`
- **Password:** `AdminPassword123!`
- **Access Point:** Click **"Admin Portal"** in the top navigation bar or navigate to `/admin`.
*(Note: As per requirements, Admin login is completely isolated and cannot be registered via the customer registration flow).*

### 🍕 Customer Account (Demo User)
- **Email:** `user@example.com`
- **Password:** `UserPassword123!`
- *(Or create your own new account using the **Register** tab with automated email verification!)*

---

## 📋 Feature Checklist Implementation Mapping

### 👤 Customer Experience
- [x] **User Registration with Email Verification:**
  - Token-based verification (`/api/auth/register` and `/api/auth/verify-email/:token`).
  - Automated verification link dispatched via `nodemailer`.
  - 1-click test verification button in the UI for instant testing.
- [x] **User Login with JWT Authorization:**
  - JWT token stored in `localStorage` and sent via `Authorization: Bearer <token>` headers.
- [x] **Forgot Password Flow:**
  - Password reset request (`/api/auth/forgot-password`) generating reset token with 1-hour expiry.
  - Reset email link + token confirmation page (`/api/auth/reset-password/:token`).
- [x] **Dashboard Displaying Available Pizza Varieties:**
  - Categorized menu (Veg, Non-Veg, Sides, Beverages, Desserts).
  - Search, Veg-only filter, and sorting.
- [x] **Custom Pizza Builder Flow (4 Sequential Steps):**
  - **Step 1:** Choose a Pizza Base (5 options: *Thin Crust, Fresh Pan Crust, Cheese Burst, Whole Wheat Crust, Gluten-Free Base*).
  - **Step 2:** Choose a Gourmet Sauce (5 options: *Classic Marinara, Spicy Peri-Peri, Creamy Garlic Alfredo, Smoky BBQ Sauce, Basil Pesto*).
  - **Step 3:** Choose a Cheese Type (5 options: *Mozzarella, Cheddar Cheese, Ricotta Cheese, Parmesan Blend, Vegan Cheese*).
  - **Step 4:** Choose Vegetables (Multiple select: *Bell Peppers, Button Mushrooms, Black Olives, Jalapenos, Caramelized Onions, Golden Sweet Corn, Fresh Basil*).
  - Live interactive pizza stack visualizer with real-time price calculation.
- [x] **Order Summary Page Before Payment:**
  - Detailed breakdown of selected bases, sauces, cheeses, and veggies.
  - Price computation: Subtotal, GST (5%), Delivery fee, applied coupon discounts, total amount.
  - Delivery address input & validation.
- [x] **Razorpay Checkout Integration (Test Mode):**
  - Interactive Razorpay modal with prominent **`Success (Confirm Order)`** button to confirm payment and transition order to kitchen.
- [x] **Real-Time Order Status Display on User Dashboard:**
  - Live stages: **`Order Received` ➔ `In Kitchen` ➔ `Sent to Delivery` ➔ `Delivered`**.
  - Real-time updates delivered via **WebSockets (Socket.io)** with automatic polling fallback.

---

### 👑 Administrator & Kitchen Management
- [x] **Separate Admin Login:**
  - Dedicated admin portal dialog / screen (`/admin`), strictly guarded by `requireAdmin` middleware.
  - Isolated from public customer sign-up.
- [x] **Inventory Dashboard:**
  - Displays real-time stock levels of:
    - **Pizza Bases** (5 varieties)
    - **Sauces** (5 varieties)
    - **Cheeses** (5 varieties)
    - **Vegetables** (7 varieties)
  - Color-coded indicators: *In Stock*, *Low Stock (< 20 units)*, *Out of Stock (0 units)*.
- [x] **Stock Automatically Decremented After Each Order:**
  - When an order is placed/confirmed, the backend automatically decrements 1 unit of base, sauce, cheese, and all selected vegetables.
- [x] **Manual Stock Update Capability:**
  - Quick increment (`+1`) and decrement (`-1`) buttons.
  - Direct number editing for exact stock count.
  - `+50 Restock` button.
  - Configurable low-stock threshold per item (e.g., set threshold to 20 or custom).
- [x] **Automated Email Notification on Low Stock (node-cron):**
  - Scheduled background monitor running every 60 seconds (`node-cron`).
  - Checks if any item has `stock <= threshold`.
  - Dispatches automated notification email to admin (`admin@slicecraft.com`) with table of affected items.
  - **"Run Stock Check Now"** button in Admin Dashboard to test the cron job trigger on demand.
  - Live **Email Alert Logs** tab in the dashboard showing all dispatched emails and Ethereal preview links.
- [x] **Order Management Panel:**
  - View all incoming orders with customer details and item customization breakdown.
  - 1-click status transition buttons (`Order Received`, `In Kitchen`, `Sent to Delivery`, `Delivered`).
- [x] **Real-Time Synchronisation:**
  - Status updates made by the Admin are instantly broadcast to the customer's dashboard via Socket.io without page reload.

---

## 🛠️ Tech Stack Overview

| Layer | Technologies Used |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons, Socket.io-client |
| **Backend** | Node.js, Express.js, Socket.io, node-cron, Nodemailer, JWT, bcryptjs |
| **Database** | MongoDB & Mongoose (with zero-config in-memory fallback store for instant local execution without installing MongoDB) |
| **Payments** | Razorpay SDK & Test Mode Checkout Simulator |

---

## 🌐 Opening the App in Browser

1. Start the app in VS Code terminal: `npm run dev`
2. Open your web browser at: **`http://localhost:5173`**
3. Backend API runs at: **`http://localhost:5000`**
