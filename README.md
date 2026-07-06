# Mini Visitor CRM System

A full-stack visitor and customer management system built with Next.js 14, MongoDB, and JWT authentication.

**Live Demo:** [https://visitor-crm.vercel.app/](https://visitor-crm.vercel.app/)

**Demo Credentials:**
- Email: `admin@visitorcrm.com`
- Password: `Admin@123`

---

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS
- **Backend:** Next.js API Routes (Node.js runtime)
- **Database:** MongoDB Atlas (via Mongoose ODM)
- **Authentication:** JWT (JSON Web Tokens) stored in an HTTP-only cookie
- **Deployment:** Vercel

---

## Features

- Login with hardcoded/dummy credentials, protected dashboard routes via middleware
- **Customer Module:** add, list, search (by name/company), edit, delete
- **Visitor Module:** check-in, checkout, full visit history
- **Dashboard:** live stats — Total Customers, Active Customers, Visitors Today, Checked-In Visitors
- Field validation (email format, 10-digit phone, required fields) on both client and server
- **Bonus:** Dark mode toggle, client-side pagination on the customers table, fully responsive UI

---

## Project Structure

```
visitor-crm/
├── app/
│   ├── api/
│   │   ├── auth/login/route.js       # POST - login
│   │   ├── auth/logout/route.js      # POST - logout
│   │   ├── customers/route.js        # GET (list/search), POST (create)
│   │   ├── customers/[id]/route.js   # GET, PUT, DELETE (single customer)
│   │   ├── visitors/route.js         # GET (list/history/filter)
│   │   ├── visitors/checkin/route.js # POST - check in a visitor
│   │   ├── visitors/checkout/route.js# POST - check out a visitor
│   │   └── dashboard/stats/route.js  # GET - dashboard counters
│   ├── login/page.js
│   └── dashboard/
│       ├── layout.js
│       ├── page.js                   # dashboard home (stats)
│       ├── customers/page.js
│       └── visitors/page.js
├── components/                       # Sidebar, Modal, StatCard, ThemeToggle
├── lib/                              # mongodb.js, auth.js, validate.js
├── models/                           # Customer.js, Visitor.js
├── middleware.js                     # protects /dashboard routes
└── .env.local.example
```

---

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/aadr7h/visitor-crm.git
cd visitor-crm
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Copy the example file and fill in your own values:
```bash
cp .env.local.example .env.local
```

Required variables:
```
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/visitor_crm
JWT_SECRET=any_long_random_string
ADMIN_EMAIL=admin@visitorcrm.com
ADMIN_PASSWORD=Admin@123
```

> Get a free `MONGODB_URI` from [MongoDB Atlas](https://www.mongodb.com/cloud/atlas). If your password contains special characters (e.g. `@`), URL-encode them (e.g. `@` → `%40`).

### 4. Run the development server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/login`.

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Body |
|---|---|---|---|
| POST | `/api/auth/login` | Log in, sets `crm_token` cookie | `{ email, password }` |
| POST | `/api/auth/logout` | Clear session cookie | — |

### Customers
| Method | Endpoint | Description | Body / Query |
|---|---|---|---|
| GET | `/api/customers?search=` | List all customers, optional search by name/company | — |
| POST | `/api/customers` | Create a customer | `{ name, email, phone, company, status }` |
| GET | `/api/customers/:id` | Get one customer | — |
| PUT | `/api/customers/:id` | Update a customer | any subset of the fields above |
| DELETE | `/api/customers/:id` | Delete a customer | — |

### Visitors
| Method | Endpoint | Description | Body / Query |
|---|---|---|---|
| GET | `/api/visitors?status=&today=` | List visitors (all / filter by status / today only) | — |
| POST | `/api/visitors/checkin` | Check in a new visitor | `{ name, phone, personToMeet, purpose }` |
| POST | `/api/visitors/checkout` | Check out a visitor | `{ id }` |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Returns `{ totalCustomers, activeCustomers, visitorsToday, checkedInVisitors }` |

All endpoints return JSON in the shape `{ success: boolean, data?, message?, error? }` and use standard HTTP status codes (`400` validation error, `401` unauthorized, `404` not found, `409` conflict, `500` server error).

---

## Database Schema

### Customer
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, validated, lowercase |
| phone | String | required, must be 10 digits |
| company | String | optional |
| status | String | `Active` \| `Inactive`, default `Active` |
| createdAt / updatedAt | Date | auto (timestamps) |

### Visitor
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| phone | String | required, must be 10 digits |
| personToMeet | String | required |
| purpose | String | required |
| checkInTime | Date | defaults to now |
| checkOutTime | Date | null until checked out |
| status | String | `Checked-In` \| `Checked-Out` |
| createdAt / updatedAt | Date | auto (timestamps) |

---

## Authentication Flow

1. User submits email/password on `/login`.
2. `/api/auth/login` validates the input and checks it against credentials from environment variables.
3. On success, a JWT is signed and set as an `httpOnly` cookie (`crm_token`).
4. `middleware.js` checks for the presence of this cookie on every request to `/dashboard/*` and redirects to `/login` if missing.
5. Logging out clears the cookie via `/api/auth/logout`.

---

## Notes

- Built as part of a technical assessment. Not used in any commercial/production context.
- Dummy/hardcoded admin credentials are used as explicitly permitted by the assignment brief.
