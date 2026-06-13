# Inventry

Inventry is a full-stack inventory management web application built with React, Vite, Express, and MongoDB. It supports role-based access for admin and customer users, product and category management, suppliers, order placement, dashboard analytics, and password reset via OTP email.

## Features

- Admin and customer authentication with JWT
- Forgot password flow with OTP verification and SMTP email delivery
- Dashboard analytics for total products, stock, orders, revenue, low-stock items, and highest-selling product
- Product, category, supplier, user, and order management
- Customer product browsing and order placement
- Role-based protected routes

## Tech Stack

- Frontend: React 19, Vite, React Router, Axios, Tailwind CSS
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Nodemailer

## Project Structure

- `frontend/` - React client
- `server/` - Express API and MongoDB models/controllers

## Prerequisites

- Node.js 18+ recommended
- MongoDB running locally or a MongoDB connection string
- SMTP credentials from a provider such as Brevo, Mailtrap, or SendGrid for OTP emails

## Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd inventry
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment

Create or update `server/.env` with:

```env
PORT=3000
MONGO_URI="mongodb://127.0.0.1:27017/pos-db"
JWT_SECRET="your_jwt_secret_key_here"
SMTP_HOST="smtp-relay.brevo.com"
SMTP_PORT=587
SMTP_USER="your_smtp_username"
SMTP_PASS="your_smtp_key"
MAIL_FROM="verified-sender@example.com"
```

Notes:
- `SMTP_PASS` must be the SMTP key/password from your email provider.
- `MAIL_FROM` should be a sender address verified by that provider.
- The forgot password flow uses OTP email delivery, so SMTP must be configured before testing it.

### 4. Start the backend

```bash
npm run dev
```

The backend runs on `http://localhost:3000` by default.

### 5. Install frontend dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

## Demo Login

The repository includes a seeded admin user:

- Email: `admin@gmail.com`
- Password: `admin`

## Available Scripts

### Backend (`server/`)

- `npm run dev` - start the API with nodemon
- `npm start` - start the API with Node.js

### Frontend (`frontend/`)

- `npm run dev` - start the Vite development server
- `npm run build` - build the production bundle
- `npm run lint` - run ESLint
- `npm run preview` - preview the production build

## Main API Routes

Base URL: `http://localhost:3000`

### Auth

- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/verify-otp`
- `POST /api/auth/reset-password`

### Dashboard

- `GET /api/dashboard`

### Products

- `GET /api/products`
- `POST /api/products/add`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

### Categories

- `GET /api/category`
- `POST /api/category/add`
- `PUT /api/category/:id`
- `DELETE /api/category/:id`

### Suppliers

- `GET /api/supplier`
- `POST /api/supplier/add`
- `PUT /api/supplier/:id`
- `DELETE /api/supplier/:id`

### Users

- `GET /api/users`
- `POST /api/users/add`
- `DELETE /api/users/:id`
- `GET /api/users/profile`
- `PUT /api/users/profile`

### Orders

- `GET /api/orders`
- `POST /api/orders/add`

## How It Works

- Admin users can manage products, categories, suppliers, users, and view dashboard analytics.
- Customer users can browse products and place orders.
- Orders reduce product stock automatically.
- The dashboard shows current inventory summaries and order activity.
- Forgot password sends an OTP to the user’s email, verifies the OTP, and then allows password reset.

## Troubleshooting

- If the forgot password endpoint returns SMTP errors, check your SMTP host, username, password/key, and sender verification.
- If the dashboard or orders pages show empty data, make sure the backend is running and MongoDB contains seeded or created records.
- If you get `Unauthorized`, confirm that the JWT token exists in local storage and the user role matches the route you are opening.

## License

This project does not currently include a license file.
