# SupportDesk — Customer Support Ticket Management System

[![SupportDesk CI](https://github.com/Sai-Srevan2004/SupportDesk/actions/workflows/ci.yml/badge.svg)](https://github.com/Sai-Srevan2004/SupportDesk/actions/workflows/ci.yml)

A full-stack customer support ticket management application built with **React, FastAPI, and MySQL**. SupportDesk provides role-based access for customers, support agents, and administrators to manage support tickets efficiently.

**Live demo:** [Frontend](https://supportdesk-fde-1.onrender.com) · [API](https://supportdesk-fde.onrender.com) · [API Docs](https://supportdesk-fde.onrender.com/docs)

> Hosted on Render. The backend may take a short while to respond on the first request after inactivity.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Running Locally](#running-locally)
- [Docker](#docker)
- [CI/CD Pipeline](#cicd-pipeline)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)
- [Future Improvements](#future-improvements)
- [Author](#author)

## Overview

SupportDesk streamlines customer support operations through a centralized ticket management system with three user roles:

| Role | Capabilities |
|---|---|
| **Customer** | Create tickets, view their own tickets, track status |
| **Agent** | View assigned tickets, update status and priority |
| **Administrator** | Manage users and tickets, assign tickets to agents |

## Features

### Authentication & Authorization
- User registration and login
- JWT-based authentication
- Access token and refresh token mechanism
- HTTP-only refresh token cookies
- Role-based access control (RBAC)
- Argon2 password hashing

### Customer
- Create support tickets
- View their own tickets and individual ticket details
- Track ticket status

### Support Agent
- View assigned tickets
- Update ticket status and priority

### Administrator
- Manage users
- View and manage all tickets
- Assign tickets to support agents

### Ticket Management
- **Priorities:** Low, Medium, High
- **Statuses:** Open, In Progress, Resolved, Closed

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| Database | MySQL (local development), PostgreSQL (production on Render) |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT, HTTP-only cookies |
| Password Hashing | Argon2 |
| Containerization | Docker, Docker Compose |
| CI | GitHub Actions |
| Deployment | Render |

## Architecture

```text
                  Users
                    |
                    v
             React Frontend
                (Vite)
                    |
                 HTTP API
                    |
                    v
             FastAPI Backend
                    |
          ----------------------
          |          |         |
       Routers    Security   SQLAlchemy
          |          |         |
          ----------------------
                    |
                    v
                 Database
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, authorization, business logic, and database operations.

## Project Structure

```text
SupportDesk/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── core/
│   │   ├── database.py
│   │   └── main.py
│   ├── alembic/
│   ├── alembic.ini
│   ├── requirements.txt
│   └── Dockerfile
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── api/
│   │   └── App.jsx
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Running Locally

### Prerequisites

- Python 3.12+
- Node.js 22+
- Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sai-Srevan2004/SupportDesk.git
cd SupportDesk
```

### 2. Start the Database

```bash
docker compose up -d
```

### 3. Configure and Run the Backend

```bash
cd backend
```

Create a `.env` file:

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/supportdesk

JWT_SECRET_KEY=your-secret-key
JWT_ALGORITHM=HS256

ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7

COOKIE_SECURE=false
COOKIE_SAMESITE=lax

FRONTEND_URL=http://localhost:5173
```

Install dependencies, apply migrations, and start the server:

```bash
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

- API: `http://localhost:8000`
- Interactive docs: `http://localhost:8000/docs`

### 4. Configure and Run the Frontend

In a new terminal:

```bash
cd Frontend
```

Create a `.env.development` file:

```env
VITE_API_URL=http://localhost:8000
```

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Docker

Docker and Docker Compose are used to run containerized services during local development.

```bash
# Build and start
docker compose up --build

# Stop
docker compose down
```

## CI/CD Pipeline

GitHub Actions validates the code on every push to `main` and on every pull request targeting `main`. The two jobs run in parallel.

**Backend Validation**
1. Checks out the repository
2. Sets up Python 3.12
3. Installs backend dependencies
4. Checks Python syntax with `compileall`

**Frontend Build**
1. Checks out the repository
2. Sets up Node.js 22 (with npm caching)
3. Installs dependencies with `npm ci`
4. Builds the React application with `npm run build`

## Deployment

The application is deployed on [Render](https://render.com):

| Component | Render Service |
|---|---|
| Frontend | Static Site |
| Backend | Web Service |
| Production database | Render PostgreSQL |

Render auto-deploy is configured to deploy after CI checks pass.

## Environment Variables

Never commit environment files containing secrets. Production configuration is maintained through the Render dashboard:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Database connection string |
| `JWT_SECRET_KEY` | Secret used to sign JWTs |
| `JWT_ALGORITHM` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token lifetime |
| `COOKIE_SECURE` | Send cookies over HTTPS only |
| `COOKIE_SAMESITE` | Cookie SameSite policy |
| `FRONTEND_URL` | Allowed frontend origin (CORS) |

The frontend uses `VITE_API_URL` to locate the backend API.

## Future Improvements

- Automated backend and frontend tests
- Linting and type checking in CI
- Docker image build and validation in CI
- Ticket filtering and search
- Ticket activity history
- Email notifications
- Improved monitoring and logging

## Author

**Sai Srevan**
GitHub: [Sai-Srevan2004](https://github.com/Sai-Srevan2004)

---

*SupportDesk — Simplifying customer support through efficient ticket management.*