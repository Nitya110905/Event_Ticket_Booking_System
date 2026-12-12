# Test report

Run on 12 December 2026 on Windows 11, Python 3.11.9, Node 20.14, PostgreSQL 17.

## Backend

Command: `cd backend && pytest --cov`

Result: **127 passed**, 0 failed.

| Test file | Tests | What it checks |
| --- | --- | --- |
| accounts/tests/test_models.py | 9 | Email users, lowercased and unique emails, admin role |
| accounts/tests/test_auth_api.py | 15 | Register, login, token refresh, current user, error messages |
| events/tests/test_models.py | 11 | Event codes, prices in paise, upcoming filter |
| events/tests/test_events_api.py | 28 | List, create, edit, delete, admin-only access, validation |
| events/tests/test_search_api.py | 16 | Name, venue, category, date and price filters |
| events/tests/test_add_seats_api.py | 11 | Adding seats, limits and permissions |
| events/tests/test_seed_command.py | 2 | Sample events load once |
| bookings/tests/test_book_api.py | 19 | Booking rules, sold out, started events, two people racing for the last seat |
| bookings/tests/test_my_bookings_api.py | 11 | Listing and cancelling bookings, seats going back |
| config/tests/test_errors.py | 5 | JSON errors for 400, 401, 404 and 500 |

Coverage (tests, migrations, asgi and wsgi left out):

```
Name                                        Stmts   Miss  Cover   Missing
-------------------------------------------------------------------------
accounts\apps.py                                4      0   100%
accounts\models.py                             50      3    94%   61, 64, 67
accounts\serializers.py                        40      0   100%
accounts\urls.py                                4      0   100%
accounts\views.py                              32      2    94%   28-29
bookings\apps.py                                4      0   100%
bookings\models.py                             29      2    93%   32, 36
bookings\serializers.py                        13      0   100%
bookings\services.py                           40      0   100%
bookings\urls.py                                3      0   100%
bookings\views.py                              20      0   100%
config\exceptions.py                           25      1    96%   10
config\settings.py                             42      6    86%   25-27, 68, 106-107
config\urls.py                                  5      0   100%
config\views.py                                 5      1    80%   9
events\apps.py                                  4      0   100%
events\fields.py                               43      1    98%   61
events\management\commands\seed_events.py      16      0   100%
events\models.py                               37      0   100%
events\permissions.py                          13      0   100%
events\search.py                               54      0   100%
events\serializers.py                          38      0   100%
events\urls.py                                  3      0   100%
events\views.py                                50      6    88%   15-16, 23-24, 29-30
-------------------------------------------------------------------------
TOTAL                                         574     22    96%
```

## Frontend

Command: `cd frontend && npm run coverage`

Result: **15 files, 89 tests passed**, 0 failed.

| Test file | Tests |
| --- | --- |
| src/utils/events.test.js | 16 |
| src/utils/format.test.js | 9 |
| src/api/api.test.js | 8 |
| src/context/AuthContext.test.jsx | 6 |
| src/context/ToastContext.test.jsx | 1 |
| src/components/BookingModal.test.jsx | 6 |
| src/components/EventCard.test.jsx | 4 |
| src/components/EventForm.test.jsx | 5 |
| src/components/Navbar.test.jsx | 4 |
| src/components/ProtectedRoute.test.jsx | 4 |
| src/components/SearchFilters.test.jsx | 3 |
| src/pages/AuthPages.test.jsx | 8 |
| src/pages/EventsPage.test.jsx | 5 |
| src/pages/BookingsPage.test.jsx | 6 |
| src/pages/AdminPage.test.jsx | 4 |

Coverage:

```
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
All files          |   92.61 |    86.63 |   81.96 |   92.61 |                   
 src               |       0 |        0 |       0 |       0 |                   
  App.jsx          |       0 |        0 |       0 |       0 | 1-30              
  auth.js          |     100 |      100 |     100 |     100 |                   
  bookings.js      |     100 |       50 |     100 |     100 | 5                 
  client.js        |     100 |      100 |     100 |     100 |                   
  events.js        |     100 |    93.33 |     100 |     100 | 3                 
  AuthLayout.jsx   |       0 |        0 |       0 |       0 | 1-15              
  AuthShell.jsx    |     100 |      100 |     100 |     100 |                   
  BookingModal.jsx |     100 |       84 |    87.5 |     100 | 40-52,77,83       
  EventCard.jsx    |     100 |      100 |     100 |     100 |                   
  EventForm.jsx    |     100 |       95 |     100 |     100 | 19,21             
  Layout.jsx       |       0 |        0 |       0 |       0 | 1-16              
  Logo.jsx         |     100 |      100 |     100 |     100 |                   
  Modal.jsx        |   94.54 |    71.42 |     100 |   94.54 | 17-19             
  Navbar.jsx       |   83.33 |    78.57 |      80 |   83.33 | 84-100            
  Perforation.jsx  |     100 |      100 |     100 |     100 |                   
  States.jsx       |     100 |      100 |     100 |     100 |                   
  AuthContext.jsx  |   97.01 |    91.66 |      80 |   97.01 | 11-12             
  ToastContext.jsx |     100 |     92.3 |   66.66 |     100 | 63                
  AdminPage.jsx    |   92.46 |    71.42 |      50 |   92.46 | ...0,64-74,95,136 
  BookingsPage.jsx |   97.63 |    84.31 |      75 |   97.63 | 95,125,167,179    
  EventsPage.jsx   |   96.11 |    89.47 |   66.66 |   96.11 | 63-65,102         
  LoginPage.jsx    |     100 |    93.33 |     100 |     100 | 32                
  RegisterPage.jsx |     100 |      100 |     100 |     100 |                   
  categories.js    |     100 |    66.66 |     100 |     100 | 11                
  events.js        |     100 |      100 |     100 |     100 |                   
  filters.js       |     100 |      100 |     100 |     100 |                   
  format.js        |   78.72 |    82.75 |    87.5 |   78.72 | 11-17,43-45       
```

App.jsx, Layout.jsx and AuthLayout.jsx only wire up routes and wrappers, so the browser run below covers them.

## End to end

The whole flow was run in Chromium (Playwright) against the Django API and PostgreSQL: sign up, filter by category, book two tickets (seats 48 to 46), cancel (back to 48), then as admin reject a duplicate event code, create an event, add seats, edit it and delete it. Every step passed. The only console error was the expected 400 from the duplicate code.

The login and sign up pages were checked at 12 window sizes from 1920x1080 down to 360x740, and neither one scrolls.
