
# Sweety - Blood Glucose Tracker

Sweety is a full-stack web application that allows users to
record, manage, and analyze their daily blood glucose readings.

Developed as part of the Kenpath Junior Full Stack Developer
technical assignment.

## Features

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected frontend routes and backend APIs
- Add, view, edit, and delete glucose readings
- Maximum four readings per user per day
- Duplicate time slot prevention
- Glucose value validation (40-600 mg/dl)
- Future date validation
- Daily glucose reports
- Month-to-date reports
- Previous month reports
- Highest, lowest, average, and total reading statistics
- Responsive user interface
- Automated unit and API tests
- Database seed script with demo account

## Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- React Router
- Axios
- CSS

### Backend

- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt
- dotenv

### Testing

- Jest
- Supertest

## Project Structure

```text
sweety/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── middleware/
│   ├── routes/
│   ├── validators/
│   ├── tests/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

Install the following software:

- Node.js (compatible with the project's Vite version)
- npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shanavasj/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Database Setup

Create a PostgreSQL database named `sweety`.

```sql
CREATE DATABASE sweety;
```

Connect to the sweety database and execute the SQL
statements from:

```text
server/database/schema.sql
```

This creates the users and readings tables.

Alternatively, using the PostgreSQL command-line tool
from the project root:

```bash
psql -U postgres -d sweety -f server/database/schema.sql
```

### 3. Backend Setup

```bash
cd server
npm ci
```

Create a `.env` file using `.env.example` as a reference.

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_NAME=sweety
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Replace the database password and JWT secret with your
own values.

Start the backend:

```bash
npm run dev
```

Backend URL:

http://localhost:5000

Health check:

http://localhost:5000/api/health

### 4. Seed Demo Data

From the server directory:

```bash
npm run seed
```

This creates a demo user and sample glucose readings
for the current and previous month.

The seed script is intended for development and
demonstration databases only.

### 5. Frontend Setup

Open a separate terminal from the project root:

```bash
cd client
npm ci
```

Create a `.env` file using `.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## Demo Account

| Field | Value |
|---|---|
| Email | demo@sweety.com |
| Password | Sweety123 |

These credentials are intended for local demonstration
purposes only.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Login and receive JWT |
| GET | /api/auth/me | Verify authentication |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/readings | Create a reading |
| GET | /api/readings | Get user's readings |
| PUT | /api/readings/:id | Update a reading |
| DELETE | /api/readings/:id | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports?date=YYYY-MM-DD | Get all three reports |

Protected endpoints require the following header:

```text
Authorization: Bearer <JWT_TOKEN>
```

### Example Reading Request

```json
{
  "reading_date": "2026-12-19",
  "time_slot": "morning",
  "value": 120
}
```

## Business Rules

- Glucose values must be integers between 40 and 600 mg/dl.
- Future dates are not permitted.
- Each user can record a maximum of four readings per day.
- Each time slot can be used only once per day.
- Users can access and modify only their own readings.

### Supported Time Slots

- Morning (fasting)
- After breakfast
- After lunch
- After dinner

## Reports

The application provides three reports based on the
selected date.

### Daily Report

Statistics and readings for the selected date.

### Month-to-Date Report

Statistics from the first day of the selected month
through the selected date.

### Previous Month Report

Statistics for the entire month preceding the selected
date's month.

Each report includes:

- Highest glucose value
- Lowest glucose value
- Average rounded to one decimal place
- Total number of readings

Empty reports display a user-friendly message.

## Database Design

### Users Table

- id
- name
- email
- password_hash
- created_at

### Readings Table

- id
- user_id
- reading_date
- time_slot
- value
- created_at
- updated_at

The users and readings tables have a one-to-many
relationship.

A unique constraint on user_id, reading_date, and
time_slot prevents duplicate daily time slots.

## Automated Testing

From the server directory:

```bash
npm test
```

### Test Results

- Test suites: 2 passed
- Total tests: 17 passed
- Failed tests: 0

### Test Coverage Areas

- Valid glucose readings
- Missing glucose values
- Minimum and maximum boundaries
- Invalid decimal values
- Future dates
- Invalid calendar dates
- Invalid time slots
- Duplicate readings
- Maximum daily reading limits
- Missing and invalid authentication tokens
- User-specific database query conditions

API tests use mocked database responses to avoid
modifying actual PostgreSQL records.

## Security

- Passwords are hashed using bcrypt.
- Protected APIs require valid JWT authentication.
- SQL queries use parameterized statements.
- Reading operations are scoped to the authenticated user.
- Environment variables are excluded from version control.
- Database constraints enforce important validation rules.

## Assumptions

- Dates are interpreted using the Asia/Kolkata time zone.
- Glucose values are measured in mg/dl.
- Glucose values are stored as integers.
- The application is designed for individual users.
- The previous month report is relative to the selected date.
- JWT tokens are stored in localStorage for this assignment.
- The application is intended for tracking and demonstration,
  not medical diagnosis or treatment.

## Future Improvements

- Interactive glucose trend charts
- Pagination and advanced reading filters
- CSV and PDF report exports
- Doctor and patient roles
- HttpOnly cookie-based authentication
- Real PostgreSQL integration tests
- Frontend automated tests
- Docker-based deployment

## Author

Shanavas J

GitHub: https://github.com/shanavasj
