# Implementation notes — front end

University Smart Helpdesk, CSCI490 Senior Project, Lebanese International University (LIU).

## 1. Technology and setup

| Item | Choice |
|---|---|
| Framework | React 19 (JavaScript / JSX) with Vite 8 |
| UI library | Material UI 9 (components, theme, icons) |
| Routing | React Router 7 (lazy-loaded pages, role guards) |
| HTTP | Axios (one client: base URL, Bearer token, error parsing) |
| Charts | Recharts 3 (analytics only) |
| Quality | ESLint (React hooks rules); end-to-end journeys with Playwright + axe-core |
| Version control | Git, GitHub repository `Frontend` (backend in its own repository) |

### Folder structure (`src`)

| Folder | Contents |
|---|---|
| `pages` | One component per route: `auth`, `tickets`, `agent`, `knowledgeBase`, `analytics`, `users`, `masterData`, dashboard, profile |
| `components` | Reusable UI: `layout` (Header, AppLayout, AuthLayout), `common` (FormField, PageHeader, DataTable…), `feedback` (EmptyState, ErrorState, LoadingState, FormErrorSummary), `tickets` (TicketCard, StatusBadge…), `agent`, `knowledgeBase`, `analytics`, `users`, `masterData` |
| `styles` | MUI theme (accessible colors, focus outline), global CSS, chart theme, accessibility helpers |
| `assets` | Logo |
| `config` | App settings (from `.env`), route paths and API endpoints, roles, ticket options |
| `services` | Axios client and one service per backend controller; validators; formatting |
| `context` | Authentication and notifications |
| `routes` | Router, `ProtectedRoute` (by role), `GuestRoute` |
| `hooks` | `useForm`, `useApiData`, `useApiList`, `useLookup` |
| `mocks` | Demo mode: synthetic sample data and an in-browser stand-in for the API |

## 2. Reusable components

| Component | Purpose | Used by |
|---|---|---|
| `layout/Header` | Top bar: menu button (phones/tablets), app name, "Demo data" label, account menu (profile, sign out) | Every signed-in page |
| `layout/AppLayout` | Skip link, Header, side menu filtered by role (drawer below 900 px), `main` landmark | Every signed-in page |
| `common/FormField` | Labeled text field: required marker, hint, character counter, error text linked to the input | New ticket and other forms |
| `common/PageHeader` | The page's only `h1`, subtitle, actions; also sets the browser tab title | Every page |
| `tickets/StatusBadge` | Ticket status with icon **and** text (never color alone), contrast ≥ 7:1 | Lists, cards, details, confirmation |
| `tickets/TicketCard` | One ticket as a card; the whole card is one keyboard-reachable link | My tickets and queue on phones/tablets |
| `tickets/TicketChips` | Priority and SLA ("Due in 3 days", "Overdue") chips | Lists, details |
| `feedback/FormErrorSummary` | Error list at the top of a form; takes the focus; each line links to its field | New ticket |
| `feedback/EmptyState` | Icon, title, text, action for empty lists | My tickets, queue |
| `feedback/ErrorState` | Failed request message with "Try again" | Lists, confirmation |
| `feedback/LoadingState` | Skeleton rows announced as "Loading…" to screen readers | Lists, confirmation |
| `common/DataTable`, `EntityFormDialog`, `ConfirmDialog`, `SubmitButton`, `PasswordField` | Admin tables, create/edit dialogs, confirmations, buttons with progress, show/hide password | Admin pages, auth pages |

## 3. Screens and navigation

| Route | Screen | Roles |
|---|---|---|
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/accept-invitation` | Account screens | Guests / email links |
| `/` | Dashboard (cards by role) | All |
| `/tickets/new` → `/tickets/:id/submitted` → `/tickets/:id` | New ticket → confirmation → ticket details | Student |
| `/tickets` | My tickets | Student |
| `/queue`, `/queue/:id` | Ticket queue, ticket workspace | Agent, Admin |
| `/knowledge-base` | Knowledge base | Agent (read), Admin |
| `/analytics`, `/users`, `/master-data/*` | Analytics, users, master data | Admin |
| `/profile`, `/forbidden`, `*` | Profile, not allowed, not found | All |

Storyboard frames, the navigation map and the differences from the storyboard: [STORYBOARD.md](STORYBOARD.md).

## 4. Forms, validation and feedback

- **Client-side validation** mirrors the backend rules (required fields, lengths, email format, password rule, student number format). It runs on submit; an error disappears as soon as the user edits the field.
- **Server-side errors** (ProblemDetails) are mapped to the same fields (`errors.Subject` → Subject) or shown as a form message (`title`), so a rule enforced only by the server is still shown in context.
- **Focus**: after a failed submit, the focus moves to the error summary (New ticket) or to the first invalid field (other forms). The empty agent reply moves the focus back to the reply box (UC-08 3a).
- **Success**: confirmation page after a new ticket; short notifications (snackbar, `role="alert"`) after actions such as "Reply sent", "Ticket closed".
- **Loading**: skeleton rows on first load, a progress bar while a list refreshes, "Submitting…" / "Sending…" buttons disabled during requests (no double submission), `aria-busy` on the busy region.
- **Empty**: "No tickets yet" with "Submit your first ticket"; "No tickets match the filters" with "Clear filters"; "No open tickets" in the queue.
- **Errors**: "Cannot reach the server", "This ticket belongs to another team", 404 messages, each with "Try again" where it makes sense.

## 5. Accessibility

| Requirement | How |
|---|---|
| Labels | Every input has a visible label (no placeholder-only fields); required fields marked "*" and announced; hints and errors linked with `aria-describedby`, `aria-invalid` on errors |
| Keyboard | Everything works with Tab / Shift+Tab / Enter / Space / Esc; "Skip to main content" is the first Tab stop; table rows contain a real link; cards are single links; dialogs and menus trap and return focus (MUI) |
| Focus visible | 3 px outline on every focused control (theme) |
| Contrast | Theme colors checked against WCAG AA: info 7.4:1, warning 5.7:1, success 7.9:1, primary 5.8:1, secondary 6.6:1 (MUI defaults for warning 3.1:1 and info 3.9:1 failed and were replaced); status badges ≥ 7:1 |
| Not color alone | Status badges have icons and text; overdue SLA has an icon and the word "Overdue" |
| Structure | Landmarks `header`, `nav` ("Main menu"), `main`, `search`; one `h1` per page; page title per route; `lang="en"` |
| Clear errors | Plain error text ("Subject is required.", "The reply cannot be empty.") next to the field and in the summary |
| External links | "(opens in a new tab)" read by screen readers |

**Automated check**: axe-core (WCAG 2.1 A and AA rules) on 11 screens — login, dashboard, my tickets (desktop and phone), new ticket (empty and with errors), confirmation, ticket details, queue (desktop and tablet), agent workspace: **0 violations**. Two issues it found during development were fixed: the account button's spoken name did not contain its visible initials, and the side menu list contained links directly instead of list items.

## 6. Responsive layout

| Viewport | Layout |
|---|---|
| Phone (390 × 844) | Drawer menu behind a button, short app name, ticket lists as cards, stacked filters, full-width buttons |
| Tablet (768 × 1024) | Drawer menu, lists as cards, filters in a column |
| Desktop (1280 × 800 and wider) | Permanent side menu, tables, filters in a row, ticket workspace in two columns |

Checked automatically: no horizontal scrolling on the dashboard, my tickets, ticket details, new ticket and profile at 390 px, and on the queue at 768 px.

## 7. API contract and demo mode

The client calls the real backend API; the contract (routes, roles, request/response bodies, error codes) is documented in the backend repository (`docs/API.md`, Swagger at `http://localhost:5099/swagger`). Every endpoint the client uses is listed in `src/config/routes.js` (`API`), and each backend controller has one service file in `src/services`.

**Demo mode** (`npm run dev:mock`, `VITE_USE_MOCKS=true`) runs without the backend: `src/mocks/mockServer.js` is an Axios adapter that answers the same routes with the same JSON shapes and errors (ProblemDetails with `code`) for the student and agent journeys, using labeled synthetic data from `src/mocks/mockData.js`. Changes are kept in the browser's localStorage so the journeys survive sign-out and reload; "Reset demo data" on the sign-in page restores the samples. Admin screens need the real API and say so in demo mode. The mock code is a separate file loaded only in demo mode.

## 8. User journeys (demonstrated)

**Journey 1 — Student submits a ticket** (worked example adapted to our system)
1. Sign in as `student1@demo.smarthelpdesk.test` → dashboard.
2. My tickets → New ticket → Submit with empty fields → error summary ("Please correct these 2 fields"), fields marked, focus on the summary.
3. Fill Subject and Description (character counter) → Submit ("Submitting…").
4. Confirmation page "Ticket #… submitted": status Open, sent to IT Support — Wi-Fi and network, priority, expected answer date → View ticket.

**Journey 2 — Agent answers with the AI suggestion**
1. Sign in as `it.agent@demo.smarthelpdesk.test` → Ticket queue (sorted by priority and SLA) → open the new ticket with the keyboard.
2. Workspace shows the AI suggestion (top articles with scores and a draft reply).
3. Send an empty reply → blocked, "The reply cannot be empty.", focus on the reply box.
4. "Use draft reply" → Send → status Answered.

**Journey 1 (continued) on a phone** — the student opens My tickets (cards), reads the reply with its cited source, and marks the issue resolved → Closed.

Screenshots: [docs/screenshots](screenshots). Automated run: `tests/journeys.cjs` (38 checks in demo mode, 37 against the real API, both passing).

## 9. Run and reproduce

```bash
npm install
npm run dev:mock          # demo mode, no backend → http://localhost:5173
npm run dev               # real API (start SmartHelpDesk.API first, http://localhost:5099)
npm run lint
npm run build

# End-to-end journeys + accessibility scan + screenshots (app running in demo mode)
npx playwright install chromium   # once
npm run test:e2e                  # results in test-results/
```

Against the real API: run the backend with `Seed:CreateDemoData = true`, `npm run dev`, then `MODE=real npm run test:e2e` (fresh database).

Demo accounts (synthetic, password `Demo@12345`): `student1@demo.smarthelpdesk.test`, `student2@demo.smarthelpdesk.test`, `it.agent@demo.smarthelpdesk.test`, `registrar.agent@…`, `finance.agent@…`, `general.agent@…`, `admin@demo.smarthelpdesk.test` (admin: real API only).
