# Prompts

Prompts a developer could use with Claude Code to build Front Row. They are written up afterwards from the finished work, not copied from the chat history. The first five describe the commits co-authored with Claude. The last five are for testing once the project is finished.

## Feature prompts

### 1. Events dashboard with search and filters

Commit: `221c9ac` Add events dashboard with search and filters

```
Build the main events page for the React + Vite frontend. It should load all upcoming
events from GET /api/events and show them as cards with name, venue, category, date,
time, ticket price and seats left. Add a filter bar that searches by name and venue,
has category chips that can be clicked on and off, and filters by a date range and a
price range. Call GET /api/events/search with only the filled-in fields, and go back
to the full list when every filter is cleared. Show loading skeletons, an empty state
and an error state with a retry button, and add an App route for it behind login.
Write the SearchFilters tests first, then make them pass.
```

### 2. Admin panel to manage events and seats

Commit: `fb6da33` Add admin panel to manage events and seats

```
Add an /admin page that only admins can open. It should list every event in a table
with code, name, date, price and seats, and let the admin create, edit and delete
events, reusing the existing EventForm inside a dialog. If the server rejects a save,
for example because of a duplicate event code, show its message. Add an "Add seats" dialog that posts to
/api/events/:id/add-seats and updates the row in place. Ask for confirmation before
deleting. Write the AdminPage tests first.
```

### 3. Redesign events as printed paper tickets

Commit: `01b8068` Redesign events as printed paper tickets

```
Use the frontend-design skill to give the events page a real identity instead of a
generic card grid. Make each event look like a printed paper ticket: coloured ticket
stock per category, a perforated stub on the right with the price and seats left,
condensed display type for event names and a warm paper background. Restyle the
search filters to match. Keep everything accessible and responsive down to 360px wide,
add small helpers for short dates and seat labels with tests, and update the existing
tests so they still pass.
```

### 4. Fix sign up overflow and match it to login

Commit: `71b8832` Fix sign up overflow and match it to login

```
The sign up page overflows the window and scrolls, while the login page fits. Make
sign up use the same AuthShell layout as login so both fit on screen at every common
size from 1920x1080 down to a 360px phone, without a scrollbar. Shorten the sign up
form where it helps. Also, in the navbar the Sign up link is highlighted and Log in
is not. Style both links the same way and only highlight the one for the current page.
```

### 5. Booking model and safe ticket booking

Commit: `db367b5` Add booking model and safe ticket booking

```
In the Django backend, add a bookings app with a Booking model (user, event, tickets,
total price in paise, status confirmed or cancelled, booked_at, cancelled_at) using
the bookings table from the schema. Add POST /api/events/:id/book. Booking has to be
safe when two people try to book the last seats at the same time, so lock the event row
inside a transaction with select_for_update and check the seats again after locking.
Refuse events that have started, sold-out events and requests for more seats than are
left, with clear messages. Copy the price onto the booking. The tests for this are
already written and failing. Make them pass without changing them.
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
