# Prompts

Prompts for the main features of Front Row, written to describe the work in each commit co-authored with Claude. They are not an export of the chat sessions. The last five are prompts for testing after the build.

## Feature prompts

### 1. Events dashboard with search and filters

Commit: `221c9ac` Add events dashboard with search and filters

```
Let's build the events dashboard next. Load upcoming events from GET /api/events and show
each one as a card: name, venue, category, date and time, price and seats left.
Above the list, add a SearchFilters component with name and venue inputs, category chips
that toggle on and off, a from/to date range and a min/max price range.
Only call /api/events/search when at least one filter is set, send just the filled-in
fields, and go back to the full list when everything is cleared.
Put the loading skeleton, empty state and error state with a retry button in a shared
States.jsx, and add the route behind ProtectedRoute.
Add tests for SearchFilters covering the chip toggle and what gets sent to search.
```

### 2. Admin panel for events and seats

Commit: `fb6da33` Add admin panel to manage events and seats

```
Now the admin side. Add an /admin route that only users with is_admin can reach.
List every event in a table with code, name, date, price and seats left, plus Edit,
Add seats and Delete actions on each row.
Reuse the existing EventForm in a modal for both create and edit, and if the API
rejects a save, like a duplicate event code, show its message in the form, not a
generic error.
Add an AddSeatsModal that posts { seats } to /api/events/:id/add-seats and updates
that row in place, no full refetch. Delete goes through a confirm dialog first.
Cover create, edit, delete and add seats in AdminPage.test.jsx with the API mocked.
```

### 3. Paper ticket redesign

Commit: `01b8068` Redesign events as printed paper tickets

```
The events page works but looks like every other card grid. Use the frontend-design
skill and give it a real identity: each event should look like a printed paper ticket.
Give each category its own ticket colour, add a perforated tear-off stub on the right
showing the price and seats left, use a condensed display font for event names and
put it all on a warm paper background.
Make a small Perforation component for the tear line, and restyle SearchFilters so it
matches.
It has to stay responsive down to 360px and keep proper contrast. Add helpers for
short dates and seat labels, with tests, and update the existing tests rather than
deleting them.
```

### 4. Sign up layout fix

Commit: `71b8832` Fix sign up overflow and match it to login

```
Sign up overflows the window and gets a scrollbar, but login fits fine. Move sign up
onto the same AuthShell layout as login so both fit without scrolling, from 1920x1080
down to a 360px phone.
Tighten the sign up form where you need to. Smaller spacing is fine, but don't
remove any fields.
Also, in the navbar Sign up is styled as a filled button and Log in as plain text.
Make them the same kind of link and only highlight the one for the page you're on.
Check it with screenshots at a few sizes before you commit.
```

### 5. Booking model and safe booking

Commit: `db367b5` Add booking model and safe ticket booking

```
The booking tests in bookings/tests/test_book_api.py are committed and failing. Make
them pass without changing them.
Add a Booking model on the bookings table: user, event, tickets, total price in paise,
status (confirmed/cancelled), booked_at and cancelled_at, with a check that tickets is
at least 1.
Put the logic in bookings/services.py, not the view. Run it inside transaction.atomic,
lock the event row with select_for_update and check the seats again after the lock, so
two people can't both get the last seats.
Refuse events that have started, sold out events and requests for more than what's
left, each with a clear message. Copy the price onto the booking so later price
changes don't affect it.
Then wire up POST /api/events/:id/book.
```

## Testing prompts after the build

### 6. Overbooking under load

```
Write a script that fires 50 parallel booking requests from 50 different test users
at an event with only 10 seats left, against the running Django server and PostgreSQL.
Check that exactly 10 tickets get booked, the other requests get a clear error, seats
never go below zero and the total of confirmed tickets matches the seats taken. Run it
a few times and report any case where the numbers don't add up.
```

### 7. Security and permissions review

```
Review the backend for security problems. Check that a normal user can't create, edit
or delete events or add seats, can't see or cancel another user's booking, and can't
book by changing IDs in the URL. Check what happens with expired, tampered and missing
JWT tokens, that passwords are only stored hashed, that login is rate limited and that
error responses don't leak stack traces. List each finding with a way to reproduce it,
then add a test for each real problem before fixing it.
```

### 8. End to end browser tests

```
Add a Playwright test suite that runs against the real frontend and backend. Cover a
new user signing up, searching by category and date, booking two tickets, seeing them
in My bookings and cancelling them, with the seat count checked at each step. Cover an
admin creating an event, being refused a duplicate event code, adding seats, editing
and deleting it. Fail the test on any unexpected console error. Use a separate test
database and clean up every user and event the suite creates.
```

### 9. Accessibility and responsive check

```
Audit every page for accessibility and layout. Run axe on each page and fix anything
serious. Check that the whole app works with only a keyboard, that dialogs trap focus
and give it back when they close, that form errors are read out by screen readers and
that colour contrast passes WCAG AA. Take screenshots at 1920, 1280, 768, 390 and 360
pixels wide and fix anything that overflows, overlaps or scrolls when it shouldn't.
```

### 10. Edge cases and API contract

```
Test the API with awkward input and compare every response with the README. Try
tickets as 0, -1, 2.5, "3", true and a huge number. Try prices with three decimals,
event codes in lower case or with spaces, dates in other time zones and a search where
the minimum is above the maximum. Try booking an event as it starts and cancelling
twice. Every error should be a 4xx with a {"detail": "..."} message that makes sense to
a user. Report anything that returns a 500 or doesn't match the docs, and add tests for it.
```
