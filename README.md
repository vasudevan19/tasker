# Tasker

A full-stack task management application for creating, organizing, and tracking daily tasks.

The project uses a React frontend and Laravel API, with JWT authentication, user-specific task access, AI-assisted voice entry, Docker-based deployment, and automated CI/CD.

## Features

* Create, edit, and delete tasks
* Add formatted task text with the rich text editor
* Mark tasks as completed or incomplete
* Group and filter tasks by date range
* AI voice assistant for speech-to-task creation
* Automatic transcript cleanup using an OpenAI-compatible chat model
* User registration, login, logout, and JWT token refresh
* Forgot-password and reset-password workflows
* User-specific task ownership: users can only access their own tasks
* HTTP-only, secure JWT cookies and CSRF protection
* Responsive React interface
* RESTful Laravel API
* Docker Compose support for development and production
* GitHub Actions CI for frontend and backend, plus SSH deployment

## Tech Stack

**Frontend**

* React 19
* TypeScript
* Tailwind CSS
* Mantine Dates
* PrimeReact Editor
* Axios
* Web Speech API

**Backend**

* Laravel 11
* PHP
* JWT Auth
* OpenAI Laravel integration
* HTML Purifier

**Database**

* MySQL 8.4

**Authentication**

* JWT
* HTTP-only cookies

**Deployment**

* Docker and Docker Compose
* Caddy
* GitHub Actions

---

## Project Structure

```text
tasker/
├── backend-api/    # Laravel REST API and automated tests
├── frontend/       # React + TypeScript frontend
├── compose.yaml    # Local Docker Compose services
├── compose.prod.yaml  # Production Docker Compose services
├── Caddyfile       # Production reverse proxy configuration
├── .github/workflows/ # CI and deployment workflow
└── README.md
```
---

## Local Setup

### Prerequisites

Make sure the following are installed:

* PHP ^8.2
* Composer
* Node.js and npm
* MySQL
* Git

### 1. Clone the repository

```bash
git clone https://github.com/vasudevan19/tasker.git

cd tasker
```

### 2. Backend Setup

Navigate to the Laravel application:

```bash
cd backend-api
```

Install PHP dependencies:

```bash
composer install
```

Create the environment file:

```bash
cp .env.example .env
```

Generate the Laravel application key:

```bash
php artisan key:generate
```

### 3. Configure the Database

Create a MySQL database for the application.

Then update the database configuration in `.env`:

```env
DB_DATABASE=tasker
DB_USERNAME=root
DB_PASSWORD=
```

Run the migrations:

```bash
php artisan migrate
```

Alternatively, copy `backend-api/.env.example` and configure `OPENAI_API_KEY` if you plan to use the AI voice assistant.

### 4. Start the Backend

```bash
php artisan serve
```

The Laravel API will be available at:

```text
http://127.0.0.1:8000
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file if required:

```bash
cp .env.example .env
```

Configure the API URL according to your Laravel backend:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at the URL shown by Vite, typically:

```text
http://localhost:5173
```

---

## Docker Setup

For a containerized development environment, configure `.env` files for the root, backend, and frontend, then run:

```bash
docker compose up --build
```

The development Compose stack starts:

* React frontend on port `3000`
* Laravel backend on port `8000`
* MySQL 8.4 on port `3306`

The production Compose stack adds Caddy for HTTPS and API routing.

---

## API

The Laravel application provides RESTful APIs for:

* Authentication
* User management
* Task creation and management
* Task completion
* Date-based task filtering
* Forgot-password and password-reset operations
* AI transcript polishing
* AI-assisted task creation

The frontend communicates with these APIs using Axios.

---

## Authentication

Tasker uses JWT-based authentication with access and refresh flows.

The authentication token is stored using **HTTP-only cookies** to prevent direct access to the token from client-side JavaScript.

CSRF protection is applied to state-changing browser requests, and authenticated task operations are restricted to the current user's tasks.

---

## AI Voice Assistant

The floating voice assistant is available on the task dashboard in browsers that support the Web Speech API, such as Chrome and Edge.

It can:

1. Capture spoken text
2. Polish and clean the transcript through the Laravel OpenAI integration
3. Let the user review or edit the text
4. Create the resulting task directly

The browser's speech-recognition support is required; the backend also requires a configured OpenAI API key.

---

## Development

Run the backend and frontend development servers separately:

**Backend**

```bash
php artisan serve
```

**Frontend**

```bash
npm run dev
```

---

## Future Improvements

Some areas I plan to explore as the project evolves:

* Automated testing
* Redis caching
* Background jobs
* Improved API documentation
* Better observability and logging

---

## Author

**Vasudevan M**

Backend Developer

[GitHub](https://github.com/vasudevan19)
