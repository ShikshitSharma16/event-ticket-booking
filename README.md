#  EventHub: Event Ticket Booking System

A full-stack event ticket booking system built with **Test-Driven Development** for the Incubyte TDD Kata.
Users can browse, search and book tickets for events, and manage their bookings. Admins can create, edit and delete events and add seats.

## Features

**Users**
- Register and log in (JWT authentication)
- Browse upcoming events, soonest first
- Search and filter by name, venue, category, date range and price range
- Book tickets with a live total; the Book button is disabled for sold-out or already-started events
- View My Bookings and cancel bookings that can still be cancelled

**Admins**
- Create, update and delete events
- Add seats to an event

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, TypeScript, Express |
| Database | MongoDB (Atlas) with Mongoose |
| Auth | JWT (jsonwebtoken), bcrypt password hashing |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Backend tests | Jest, Supertest (against a real, separate MongoDB test database) |
| Frontend tests | Vitest, React Testing Library |

## Business Rules and How They Are Enforced

| Rule | Implementation |
|---|---|
| Unique event code | Checked in `eventService` on create and update (update ignores the event itself), plus a unique index as a safety net. Returns **409**. |
| Valid ticket count | Must be a whole number ≥ 1 (`assertPositiveInteger`). Invalid requests return **400** and seats never change. |
| No overselling | Booking uses **one atomic** `findOneAndUpdate` that only decrements seats if `seatsAvailable >= tickets` and the event has not started, so two simultaneous bookings cannot oversell. |
| No past events | The same atomic condition requires `dateTime > now`. Returns **400**. |
| Booking record | Stores user, event, tickets, total price (price **snapshot** at booking time), booked-at timestamp and status. |
| Cancellation | Only the owner (**403** otherwise), only before the event starts, never twice. The status changes atomically from `confirmed` to `cancelled`, so seats are returned exactly once. |

## Architecture

```
backend/src
├── models/        Mongoose schemas (User, Event, Booking)
├── services/      Business logic (auth, events, bookings)
├── controllers/   HTTP request → service → HTTP response
├── routes/        URL → controller mapping and auth middleware
├── middleware/    JWT authentication, admin check, central error handler
├── utils/         AppError, asyncHandler, validation helpers
├── config/        Environment and database connection
└── scripts/       Admin and sample-event seed scripts

frontend/src
├── api/           Fetch client (token handling) and typed endpoints
├── context/       Auth context (logged-in user, login, logout)
├── components/    EventCard, BookingCard, modals, filters, navbar
├── pages/         Events, My Bookings, Admin, Login, Register
└── utils/         Booking availability rules and formatting
```

Each layer has one responsibility: controllers contain no business logic, and services know nothing about HTTP. That keeps the logic easy to test and change.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Logged in |
| GET | `/api/events/search?name=&venue=&category=&from=&to=&minPrice=&maxPrice=` | Logged in |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/book` `{ "tickets": 2 }` | Logged in |
| POST | `/api/events/:id/add-seats` `{ "seats": 50 }` | Admin |
| GET | `/api/bookings/me` | Logged in |
| POST | `/api/bookings/:id/cancel` | Booking owner |

## Running Locally

### Prerequisites
- Node.js 20 or newer
- A MongoDB database (a free MongoDB Atlas cluster or a local MongoDB server)

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_booking?retryWrites=true&w=majority
MONGO_URI_TEST=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_booking_test?retryWrites=true&w=majority
JWT_SECRET=any-long-random-string
PORT=5000
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose-a-strong-password
```

> Tests always use a separate database (`event_booking_test`) and clear it between tests, so they never touch real data.

```bash
npm run seed:admin    # creates the admin user from .env
npm run seed:events   # optional: adds sample events
npm run dev           # API on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev           # app on http://localhost:5173
```

The frontend calls `http://localhost:5000` by default. To use another API URL, create `frontend/.env` with `VITE_API_URL=https://your-api-url`.

### 3. Log in
- **Admin:** the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`
- **User:** register a new account from the app

## Tests

```bash
cd backend && npm test               # 46 API tests
cd backend && npm run test:coverage  # with coverage
cd frontend && npm test              # 14 component and logic tests
```

### Test Report
- **Backend:** 46 tests passing, 96% line coverage. Full output: [`docs/backend-test-report.txt`](docs/backend-test-report.txt)
- **Frontend:** 14 tests passing. Full output: [`docs/frontend-test-report.txt`](docs/frontend-test-report.txt)

![Coverage](docs/screenshots/coverage.png)

The commit history follows **Red → Green → Refactor**: each feature starts with a `test:` commit containing failing tests, followed by a `feat:` commit that makes them pass, with `refactor:` commits where the design was cleaned up under passing tests.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Events](docs/screenshots/events.png) |
| ![Search](docs/screenshots/search.png) | ![Booking](docs/screenshots/booking.png) |
| ![My Bookings](docs/screenshots/my-bookings.png) | ![Admin](docs/screenshots/admin.png) |
| ![Admin form](docs/screenshots/admin-form.png) | ![Mobile](docs/screenshots/mobile.png) |

## My AI Usage

### Tools used
- **Claude** (Anthropic, used through claude.ai inside a Claude Project). It was the only AI tool I used for this assessment.

### How I used it
- **Planning:** I shared the assessment PDF and used Claude to plan the stack (choosing from the options the PDF allows), the folder structure and a schedule for the deadline.
- **Writing tests first:** For each feature, Claude drafted the failing test cases. I ran each one to confirm it failed for the right reason (RED) before any implementation was written.
- **Implementation:** Claude generated the initial implementation for each GREEN step (models, services, controllers, routes, React components). I ran the tests to confirm they passed, and tested every feature manually in the browser.

- **Refactoring:** Claude proposed splitting the first working auth code into service, controller and route layers with a central error handler. The existing tests proved the behaviour did not change.

- **Debugging:** Claude helped diagnose real problems I hit on the way:
  - TypeScript 7 being incompatible with ts-jest (pinned TypeScript 5)
  - MongoDB Atlas `querySrv ECONNREFUSED` on Windows (set public DNS servers before connecting)
  - Tests accidentally sharing the default `test` database (forced a dedicated test database and cleanup on start)
  - Atlas authentication failures (created a dedicated database user so my other projects were not affected)
  - Several strict Mongoose and TypeScript typing errors
- **Documentation:** Claude helped draft this README, which I reviewed and edited.

Every commit where AI was used has Claude as a co-author.

### Reflection

AI saved me a lot of time on setup and boilerplate, but I still ran every test myself and checked that each one failed before it passed. 
I caught a few problems on my own, like my tests and app sharing one database. 
I learned why booking needs a single atomic update to avoid overselling. 
Next time I would read each generated file more carefully before committing it.
