# Front Row – Event Ticket Booking System

A full-stack event ticket booking app. Users can browse upcoming concerts, conferences, sports and theatre events, search and filter them, book tickets and manage their bookings. Admins can create, update and delete events and add seats.

**Tech stack**

| Layer    | Tech                                              |
| -------- | ------------------------------------------------- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Axios |
| Backend  | Python, Django, Django REST Framework (in progress) |
| Database | PostgreSQL                                        |
| Testing  | Vitest, React Testing Library                     |

## Project structure

```
Event_Ticket_Booking_System/
├── frontend/          React + Vite SPA
│   └── src/
│       ├── api/        axios client and endpoint calls
│       ├── components/ reusable UI (cards, modals, forms, navbar)
│       ├── context/    auth and toast providers
│       ├── pages/      events, bookings, admin, login, register
│       └── utils/      booking rules, formatters, filters
└── backend/           Django API (coming next)
```

## Features

- Register and log in with JWT based auth
- Dashboard of upcoming events with ticket style cards
- Search by name plus filters for category, venue, date range and price range
- Book button with a ticket picker and live total; disabled when sold out or the event has started
- My Bookings page with tabs (upcoming, past, cancelled) and cancel option for bookings that can still be cancelled
- Admin panel to create, edit and delete events and add seats
- Responsive paper ticket design: each category is printed on its own ticket colour, and the stub tears off when a booking is confirmed

## Running the frontend locally

Requirements: Node.js 20+ and npm.

```bash
cd frontend
npm install
cp .env.example .env      # set VITE_API_URL if the API is not on localhost:8000
npm run dev
```

The app runs at http://localhost:5173.

Other scripts:

```bash
npm test            # run the test suite once
npm run test:watch  # watch mode
npm run coverage    # tests with a coverage report
npm run build       # production build
npm run lint
```

## API the frontend expects

Base URL: `VITE_API_URL` (default `http://localhost:8000/api`). Protected routes send `Authorization: Bearer <token>`.

| Method | Endpoint                     | Notes                                   |
| ------ | ---------------------------- | --------------------------------------- |
| POST   | `/auth/register`             | `{ username, email, password }`         |
| POST   | `/auth/login`                | returns `{ access, user }`              |
| GET    | `/events`                    | upcoming events                         |
| GET    | `/events/search`             | `name, venue, category, date_from, date_to, min_price, max_price` |
| POST   | `/events`                    | admin                                   |
| PUT    | `/events/:id`                | admin                                   |
| DELETE | `/events/:id`                | admin                                   |
| POST   | `/events/:id/book`           | `{ tickets }`                           |
| POST   | `/events/:id/add-seats`      | `{ seats }`, admin                      |
| GET    | `/bookings/me`               | logged in user's bookings               |
| POST   | `/bookings/:id/cancel`       | owner only                              |

The `user` object should include `is_admin` (or `is_staff`) so the UI can show admin screens.

## Test report

Frontend suite (`npm run coverage`):

```
Test Files  14 passed (14)
     Tests  76 passed (76)

Coverage: 93.2% statements, 86.4% branches, 93.2% lines
```

Tests cover the booking rules (ticket count, sold out, past events, cancellation), formatters, auth context, route guards, login/register forms, event card, booking modal, search filters, events page, bookings page, admin panel and API calls.

## Screenshots

Taken with sample data while the backend is being built.

| What's on | Filters |
| --- | --- |
| ![What's on](docs/screenshots/events.png) | ![Filters](docs/screenshots/filters.png) |

| Booking confirmed | My bookings |
| --- | --- |
| ![Booking confirmed](docs/screenshots/booked.png) | ![My bookings](docs/screenshots/bookings.png) |

| Manage events | Log in |
| --- | --- |
| ![Manage events](docs/screenshots/admin.png) | ![Log in](docs/screenshots/login.png) |

<img src="docs/screenshots/events-mobile.png" alt="What's on, mobile" width="300" />

## My AI Usage

**Tool used:** Claude Code (Anthropic).

**How I used it**

- Planned the frontend structure and the API contract the backend will follow
- Generated boilerplate for the Vite + Tailwind setup and the axios client
- Helped write tests first for the booking rules and components, then the code to make them pass
- Built larger pieces like the events dashboard and the admin panel, which I then reviewed and adjusted
- Used the frontend-design skill to rework the visual design into the paper ticket look, then checked it with screenshots
- Debugged tooling issues, for example jsdom and jest-dom version mismatches with Node 20

**Reflection**

AI sped up the repetitive parts like form wiring, test setup and styling, so I could spend more time on the actual rules: when a booking is allowed, when it can be cancelled and how errors from the API are shown. Writing tests first kept the generated code honest, since every piece had to pass checks I agreed with before it went in. I still reviewed every change and kept the commit history small and readable.
