# Front Row – Event Ticket Booking System

Front Row is a full-stack app for booking tickets to concerts, conferences, sports and theatre. People sign up with their email, browse upcoming events, search and filter them, book seats and cancel bookings until the event starts. Admins create, edit and delete events and add seats.

| Layer    | Tech                                                                 |
| -------- | -------------------------------------------------------------------- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Axios                 |
| Backend  | Python 3.11, Django 5.2, Django REST Framework, Simple JWT           |
| Database | PostgreSQL 17                                                        |
| Testing  | pytest + pytest-django (backend), Vitest + React Testing Library (frontend) |

## Project structure

```
Event_Ticket_Booking_System/
├── backend/                 Django API
│   ├── config/              settings, urls, JSON error handling
│   ├── accounts/            email based user model, register, login, me
│   ├── events/              event model, CRUD, search, add seats, seed command
│   └── bookings/            booking model, booking and cancelling with row locks
├── frontend/                React + Vite single page app
│   └── src/
│       ├── api/             axios client and endpoint calls
│       ├── components/      tickets, modals, forms, navbar, layouts
│       ├── context/         auth and toast providers
│       ├── pages/           what's on, my bookings, manage events, login, sign up
│       └── utils/           booking rules, formatters, filters
└── docs/screenshots/
```

## Data model

| Table      | Columns                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `users`    | id, email (unique, case-insensitive), password (hashed), role (`user` / `admin`), is_active, created_at |
| `events`   | id, code (unique, stored upper case), name, venue, category (`concert`, `conference`, `sports`, `theatre`), starts_at, price_cents, seats_available, created_at, updated_at |
| `bookings` | id, user_id, event_id, tickets (at least 1), total_price_cents, status (`confirmed` / `cancelled`), booked_at, cancelled_at |

Prices are stored in paise as integers so totals never pick up rounding errors. The API sends and accepts rupees.

## Business rules

- **Unique event code.** Creating or updating an event with a code that is already used (in any letter case) is rejected with `An event with code CON-101 already exists.`
- **Ticket count.** Must be a whole number of at least 1 and no more than the seats available. Anything else is rejected with a clear message and seats do not change.
- **No past events.** An event that has started cannot be booked.
- **Booking record.** Each booking stores the user, event, tickets, total price (price at booking time × tickets), booking time and status.
- **Cancellation.** Only the person who booked can cancel, only before the event starts, and only once. Cancelling gives the seats back.
- **No overselling.** Booking and cancelling lock the event row (`SELECT ... FOR UPDATE`), so two people cannot buy the last seat at the same time. A test runs two parallel bookings for one seat to prove it.

## Running locally

### 1. Database

You need PostgreSQL running. Create a database:

```bash
createdb ticket_booking
```

### 2. Backend

Requirements: Python 3.11+.

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # Windows
source .venv/bin/activate         # macOS / Linux
pip install -r requirements.txt
cp .env.example .env              # then set DATABASE_URL and DJANGO_SECRET_KEY
python manage.py migrate
python manage.py createsuperuser  # asks for email and password, creates an admin
python manage.py seed_events      # optional: adds 8 sample upcoming events
python manage.py runserver 8000
```

The API runs at http://localhost:8000/api.

### 3. Frontend

Requirements: Node.js 20+.

```bash
cd frontend
npm install
cp .env.example .env              # VITE_API_URL defaults to http://localhost:8000/api
npm run dev
```

The app runs at http://localhost:5173. Sign up to get a regular account, or log in with the admin you created to see **Manage events**.

## API

All routes are under `/api`. Everything except register and login needs `Authorization: Bearer <access token>`.

| Method | Endpoint                    | Who        | Notes |
| ------ | --------------------------- | ---------- | ----- |
| POST   | `/auth/register`            | anyone     | `{ email, password }` → `{ access, refresh, user }`. New accounts are always regular users. |
| POST   | `/auth/login`               | anyone     | `{ email, password }` → `{ access, refresh, user }` |
| POST   | `/auth/refresh`             | anyone     | `{ refresh }` → `{ access }` |
| GET    | `/auth/me`                  | logged in  | current user |
| GET    | `/events`                   | logged in  | upcoming events, soonest first. Admins can add `?include_past=true`. |
| GET    | `/events/search`            | logged in  | `name`, `venue`, `category`, `date_from`, `date_to` (YYYY-MM-DD), `min_price`, `max_price` (rupees) |
| GET    | `/events/:id`               | logged in  | one event |
| POST   | `/events`                   | admin      | create |
| PUT / PATCH | `/events/:id`          | admin      | update |
| DELETE | `/events/:id`               | admin      | delete |
| POST   | `/events/:id/book`          | logged in  | `{ "tickets": 2 }` |
| POST   | `/events/:id/add-seats`     | admin      | `{ "seats": 50 }` |
| GET    | `/bookings/me`              | logged in  | your bookings, newest first |
| POST   | `/bookings/:id/cancel`      | owner      | cancel a booking |

Event JSON:

```json
{
  "id": 4,
  "event_code": "THR-045",
  "name": "Tumhari Amrita",
  "venue": "Prithvi Theatre, Mumbai",
  "category": "theatre",
  "date_time": "2026-12-24T20:30:00+05:30",
  "ticket_price": "600.00",
  "seats_available": 48
}
```

Errors always carry a readable `detail`, plus `errors` with per-field messages when there are any:

```json
{ "detail": "Only 10 seats are available." }
```

Login and register are rate limited (20 requests a minute by default, `AUTH_THROTTLE_RATE`).

## Test report

Backend (`cd backend && pytest --cov`):

```
127 passed
Coverage: 96% of application code (tests and migrations excluded)
```

Covers the user model, register/login/me, event CRUD and permissions, unique codes, search filters and their validation, booking rules, the parallel booking race, cancelling, adding seats, JSON errors and the seed command.

Frontend (`cd frontend && npm run coverage`):

```
Test Files  15 passed (15)
     Tests  89 passed (89)
Coverage: 92.6% statements, 86.6% branches, 92.6% lines
```

Covers the booking rules, formatters, auth state, route guards, login and sign up forms, event tickets, booking dialog, search filters, events page, bookings page, admin page, toasts and API calls.

The full output with coverage per file is in [docs/test-report.md](docs/test-report.md).

On top of the unit tests, the full flow was run in a real browser against the Django API and PostgreSQL: sign up, filter by category, book two tickets, cancel the booking, then as admin reject a duplicate code, create an event, add seats, edit it and delete it.

## Screenshots

| What's on | Filters |
| --- | --- |
| ![What's on](docs/screenshots/events.png) | ![Filters](docs/screenshots/filters.png) |

| Booking confirmed | My bookings |
| --- | --- |
| ![Booking confirmed](docs/screenshots/booked.png) | ![My bookings](docs/screenshots/bookings.png) |

| Manage events | Create event |
| --- | --- |
| ![Manage events](docs/screenshots/admin.png) | ![Create event](docs/screenshots/admin-form.png) |

| Log in | Phone views |
| --- | --- |
| ![Log in](docs/screenshots/login.png) | <img src="docs/screenshots/register-mobile.png" alt="Sign up on a phone" width="220" /> <img src="docs/screenshots/events-mobile.png" alt="What's on on a phone" width="220" /> |

## My AI Usage

**Tool used:** Claude Code (Anthropic).

**How I used it**

- Planned the frontend structure and the API contract, then built the Django backend to match it
- Generated boilerplate for the Vite + Tailwind setup, the axios client and the Django project settings
- Wrote tests first for each backend piece (user model, auth, events, search, booking, cancelling, adding seats), committed them, then wrote the code to make them pass
- Built larger pieces like the events dashboard, the admin panel and the locked booking service, which I then reviewed and adjusted
- Used the frontend-design skill to rework the visual design into the paper ticket look, then checked it with screenshots at many screen sizes
- Ran end-to-end checks in a headless browser against the real API and database
- Debugged tooling issues, for example jsdom and jest-dom version mismatches with Node 20 and a Windows timestamp quirk in a test

The main prompts are in [prompts/prompts.md](prompts/prompts.md): one for each commit marked "Built by Claude", plus five for testing after the build.

**Reflection**

AI sped up the repetitive parts like form wiring, serializers, test setup and styling, so I could spend more time on the actual rules: when a booking is allowed, when it can be cancelled, how to stop two people buying the same seat and how errors reach the user. Writing tests first kept the generated code honest, since every piece had to pass checks I agreed with before it went in. I still reviewed every change and kept the commit history small and readable.
