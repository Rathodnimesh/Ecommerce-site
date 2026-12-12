# ShopKart — Online Shopping Web Application

A complete, beginner-friendly full-stack Online Shopping Web Application built with **React.js (Vite + Tailwind CSS)** for the frontend and **Python (FastAPI + SQLite + SQLAlchemy)** for the backend.

---

## Project Structure

```text
online-shopping-app/
├── backend/
│   ├── auth.py            # PBKDF2 password hashing & JWT session helpers
│   ├── database.py        # SQLite engine & SQLAlchemy session setup
│   ├── main.py            # FastAPI app, CORS, and all REST API endpoints
│   ├── models.py          # User, Product, CartItem, Order, OrderItem models
│   ├── requirements.txt   # Python dependencies
│   ├── schemas.py         # Pydantic request/response validation schemas
│   └── seed.py            # Auto-seeds 30 products across 12 categories on startup
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── api/client.js          # Axios client with JWT interceptor
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── ProductCard.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   ├── AuthContext.jsx    # Buyer login/register & localStorage session
│       │   └── CartContext.jsx    # Cart sync with backend + guest cart support
│       ├── pages/
│       │   ├── CartPage.jsx
│       │   ├── CheckoutPage.jsx
│       │   ├── HomePage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── OrderSuccessPage.jsx
│       │   ├── OrdersPage.jsx
│       │   └── RegisterPage.jsx
│       ├── utils/format.js        # INR formatting & image fallback helper
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── README.md
```

---

## Prerequisites

- **Python 3.10+**
- **Node.js 18+** and **npm**

---

## How to Run Locally

Open **two terminal windows** (one for the backend and one for the frontend).

### 1. Start the Backend Server (FastAPI + SQLite)

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Windows (Command Prompt):**
  ```cmd
  venv\Scripts\activate.bat
  ```
- **macOS / Linux:**
  ```bash
  source venv/bin/activate
  ```

Install dependencies and start FastAPI:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- The SQLite database (`backend/shopkart.db`) and all **12 categories / 30 sample products** are created and seeded automatically on first startup.
- Backend API runs at: `http://localhost:8000`
- Interactive Swagger API docs: `http://localhost:8000/docs`

---

### 2. Start the Frontend Server (React + Vite + Tailwind CSS)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

- Frontend runs at: `http://localhost:5173`
- Open `http://localhost:5173` in your browser.

---

## Core Features Implemented

1. **Buyer Authentication (`/register`, `/login`)**
   - Buyer-only registration with Full Name, Email, Password, and Phone Number.
   - JWT token & user profile persisted in `localStorage` across page reloads.

2. **Product Catalog, Search & 12 Categories (`/`)**
   - Categories: `Mobile`, `Headphone`, `Shirt`, `T-Shirt`, `Bags`, `Watch`, `Cricket Kit`, `Cycle`, `TV`, `Laptop`, `Stationery`, `Chair`.
   - Live search bar + category filter bar.

3. **Shopping Cart (`/cart`)**
   - Add to Cart from any product card, increment (`+`) / decrement (`-`), remove items, and live INR (`₹`) total calculation.

4. **Checkout & Conditional Payment Rules (`/checkout`)**
   - Delivery Address form (Full Name, Mobile Number, Street Address, City, State, Pincode).
   - **Cash on Delivery (COD):** Enabled **only when `total_amount > ₹250`** (enforced in both UI and FastAPI backend). Orders `<= ₹250` disable COD and show: *"Cash on Delivery is only available for orders above ₹250."*
   - **Debit Card (Dummy Payment):** Always enabled with Cardholder Name, 16-digit Card Number, Expiry Date (`MM/YY`), and CVV validation.

5. **Order Confirmation & Order History (`/order-success/:orderId`, `/orders`)**
   - Saves the order and order items in SQLite, clears the user's cart, displays an **Order Placed Successfully** screen, and lists all past orders under **My Orders**.

---

## Quick Test Tip (COD Rule)

- **Test `<= ₹250` (COD Disabled):** Add *Reynolds Smooth Gel Pen & Highlighter Combo (₹149)* or *Essential Cotton Crew Neck T-Shirt (₹249)* to your cart and proceed to Checkout. You will see the COD option disabled with the ₹250 notice, and Debit Card selected.
- **Test `> ₹250` (COD Enabled):** Increase quantity to 2 or add any item above ₹250, then proceed to Checkout. Both Cash on Delivery and Debit Card will be available.

---

## Deploying to Production (Render + Vercel)

1. **Populate static images locally once** before pushing to GitHub by starting the backend once (`uvicorn main:app --reload --port 8000`) so `backend/static/images/` contains all 13 `.jpg` product photos.
2. **Push to GitHub** (`.gitignore` excludes `venv/`, `node_modules/`, and local `.db` files while keeping `backend/static/images/*.jpg`).
3. **Deploy Backend on Render:**
   - Create a Web Service from your GitHub repo (or use the included `render.yaml` Blueprint).
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - `RENDER_EXTERNAL_URL` is detected automatically for `/static/images` URLs, and `*.vercel.app` origins are allowed in CORS (you can also set `FRONTEND_URL`).
4. **Deploy Frontend on Vercel:**
   - Import the repo on Vercel with Root Directory `frontend` (`vercel.json` handles React Router refreshes).
   - Add Environment Variable `VITE_API_URL=https://<your-render-backend>.onrender.com`.

