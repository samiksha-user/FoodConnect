# FoodConnect - Food Donation System

A full-stack web application that connects **food donors** with **receivers** (NGOs, shelters,
community kitchens and individuals). Donors post surplus food, receivers request it, and admins
verify accounts and handle complaints.

**Repository:** https://github.com/samiksha-user/FoodConnect

---

## Highlights

- Role-based access control for **donor**, **receiver** and **admin** using JWT.
- One-time admin verification workflow for new accounts (approve / reject).
- Donation lifecycle management: available, reserved, expired, completed, cancelled.
- Email notifications via Nodemailer for approvals and request status changes.
- Image uploads through Multer + ImageKit.
- Centralized error handling and async request wrapper on the API.

---

## Tech Stack

| Layer      | Technology                                                                 |
| ---------- | -------------------------------------------------------------------------- |
| Frontend   | React 19, Vite 7, React Router 7, Tailwind CSS 4, React Icons, Toastify     |
| Backend    | Node.js, Express 5                                                          |
| Database   | PostgreSQL                                                                  |
| ORM        | Prisma 7 (`@prisma/adapter-pg`)                                             |
| Auth       | JWT (`jsonwebtoken`) + bcryptjs                                            |
| Uploads    | Multer + ImageKit                                                           |
| Email      | Nodemailer (SMTP)                                                           |
| Tooling    | ESLint 9, nodemon, dotenv                                                   |

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["Client (Browser)"]
        direction TB
        UI["React 19 + Vite + Tailwind CSS"]
        ROUTER["React Router + Protected Routes"]
        UI --> ROUTER
    end

    subgraph Server["Server (Node.js + Express 5)"]
        direction TB
        API["REST API /api/*"]
        MW["Middleware: auth (JWT), authorize, upload, errors"]
        CTRL["Controllers"]
        SRV["Services: mail, storage, food status"]
        API --> MW --> CTRL
        CTRL --> SRV
    end

    subgraph Data["Data and External Services"]
        direction TB
        PRISMA["Prisma ORM Client"]
        PG[("PostgreSQL")]
        IMG["ImageKit / local uploads"]
        MAIL["Nodemailer SMTP"]
        PRISMA --> PG
    end

    ROUTER -->|"HTTP - JSON + JWT"| API
    CTRL --> PRISMA
    CTRL --> IMG
    SRV --> MAIL
```

---

## Database Schema

```mermaid
erDiagram
    USER {
        int id PK
        string name
        string email UK
        string password
        string phone
        string address
        enum role "donor | receiver | admin"
        enum status "pending | approved | rejected"
        datetime approvedAt
        datetime createdAt
    }
    DONOR {
        int id PK,FK
        string businessName
        string type
        string location
    }
    RECEIVER {
        int id PK,FK
        string organizationName
        string type
        string location
    }
    ADMIN {
        int id PK,FK
        string name
        string email UK
        string password
    }
    FOOD_ITEM {
        int id PK
        string name
        string category
        string unit
    }
    FOOD_DONATION {
        int id PK
        int donorId FK
        int itemId FK
        string foodType
        string foodName
        int quantity
        datetime pickupTime
        string image
        string description
        datetime expiryDate
        string location
        enum status "available | reserved | expired | completed | cancelled"
    }
    DONATION_REQUEST {
        int id PK
        int donationId FK
        int receiverId FK
        datetime requestDate
        int quantity
        string status
        string message
    }
    DONATION_STATUS {
        int id PK
        int requestId FK
        string statusName
        string description
    }
    COMPLAINT {
        int id PK
        int userId FK
        int adminId FK
        string description
        string reply
        string status
        datetime createdAt
        datetime repliedAt
    }

    USER ||--o| DONOR : "has profile"
    USER ||--o| RECEIVER : "has profile"
    USER ||--o| ADMIN : "has profile"
    USER ||--o{ COMPLAINT : files
    ADMIN ||--o{ COMPLAINT : replies
    DONOR ||--o{ FOOD_DONATION : posts
    FOOD_ITEM ||--o{ FOOD_DONATION : categorizes
    FOOD_DONATION ||--o{ DONATION_REQUEST : receives
    RECEIVER ||--o{ DONATION_REQUEST : makes
    DONATION_REQUEST ||--o{ DONATION_STATUS : tracks
```

---

## Project Structure

```text
FOOD DONATION SYSTEM/
├── BACKEND/
│   ├── app.js                 # Express app and route mounting
│   ├── server.js              # HTTP server entry point
│   ├── controller/            # Request handlers
│   ├── routes/                # Express routers
│   ├── middleware/            # auth, authorize, upload, error handling
│   ├── services/              # mail, storage, food status
│   ├── prisma/                # schema, migrations, seed
│   └── DB/db.config.mjs       # Prisma client
│
├── FRONTEND/
│   └── src/
│       ├── api/               # API helpers
│       ├── components/        # Reusable UI components
│       ├── pages/             # Pages (auth/, dashboard/)
│       ├── Routes/            # Protected routes
│       └── utils/             # Helpers
│
├── docs/screenshots/          # Project screenshots
└── README.md
```

---

## API Overview

Base URL: `http://localhost:3000/api`

| Resource          | Key Endpoints                                                              |
| ----------------- | -------------------------------------------------------------------------- |
| Auth / Users      | `POST /users/register`, `POST /users/login`, `GET/PUT/DELETE /users/:id`   |
| Donors            | `POST /donors`, `GET /donors`, `GET/PUT/DELETE /donors/:id`                |
| Receivers         | `POST /receivers`, `GET /receivers`, `GET/PUT/DELETE /receivers/:id`       |
| Food Items        | `GET /food-items`, `GET /food-items/:id`                                   |
| Food Donations    | `GET /food-donations`, `GET /food-donations/my`, `POST/PUT/DELETE`         |
| Donation Requests | `GET /donation-requests`, `GET /donation-requests/my`, `POST/PUT/DELETE`   |
| Donation Statuses | `GET /donation-statuses`, `POST/PUT/DELETE`                                |
| Admin             | `GET /admins/pending-users`, `PUT /admins/users/:id/approve`, `.../reject` |
| Complaints        | `POST /complaints`, `GET /complaints/my`, `GET /complaints`, `PUT/DELETE`  |

Protected routes require `Authorization: Bearer <token>`.

---

## Getting Started

**Prerequisites:** Node.js 18+, PostgreSQL, npm.

### Backend

```bash
cd BACKEND
npm install
# create .env with DATABASE_URL, JWT_SECRET, SMTP_* and IMAGEKIT_PRIVATE_KEY
npx prisma generate
npx prisma migrate deploy
npm run seed        # optional
npm run server
```

### Frontend

```bash
cd FRONTEND
npm install
# create .env with: VITE_API_URL=http://localhost:3000/api
npm run dev
```

Runs on `http://localhost:5173` (frontend) and `http://localhost:3000` (backend).

---

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@foodconnect.com` | `Admin@12345` |
| Donor | `samiksha@gmail.com` | `samikshaA45@` |
| Receiver | `helpinghandnepal@gmail.com` | `Helpinghandnepal123#` |

---

## Screenshots

Screenshots captured from the running application.

### Public Pages

| Home | Browse Food |
| :---: | :---: |
| ![Home](docs/screenshots/01-public/home.png) | ![Browse Food](docs/screenshots/01-public/browse-food.png) |
| **Food Details** | **About** |
| ![Food Details](docs/screenshots/01-public/food-details.png) | ![About](docs/screenshots/01-public/about.png) |

### Authentication

| Register (role selection) | Register Form |
| :---: | :---: |
| ![Register](docs/screenshots/02-auth/register-role.png) | ![Register Form](docs/screenshots/02-auth/register-form.png) |
| **Sign In** | |
| ![Sign In](docs/screenshots/02-auth/sign-in.png) | |

### Donor

| Donor Dashboard | My Donations |
| :---: | :---: |
| ![Donor Dashboard](docs/screenshots/03-donor/donor-dashboard.png) | ![My Donations](docs/screenshots/03-donor/my-donations.png) |
| **Donate Food** | |
| ![Donate Food](docs/screenshots/03-donor/donate-food.png) | |

### Receiver

| Receiver Dashboard | Request Food |
| :---: | :---: |
| ![Receiver Dashboard](docs/screenshots/04-receiver/receiver-dashboard.png) | ![Request Food](docs/screenshots/04-receiver/request-food.png) |

### Admin

| Admin Dashboard | Manage Users |
| :---: | :---: |
| ![Admin Dashboard](docs/screenshots/05-admin/admin-dashboard.png) | ![Manage Users](docs/screenshots/05-admin/manage-users.png) |
| **Complaints** | |
| ![Complaints](docs/screenshots/05-admin/complaints.png) | |

### Shared

| Profile | File a Complaint |
| :---: | :---: |
| ![Profile](docs/screenshots/06-shared/profile.png) | ![File a Complaint](docs/screenshots/06-shared/complaint-form.png) |

---

## Author

[samiksha-user](https://github.com/samiksha-user)
