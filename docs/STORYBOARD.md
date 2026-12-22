# Storyboard and implemented screens

The storyboard below was derived from our Use Cases (Deliverable 3): one frame per screen a user passes through in each use case, in order. Each frame lists what the screen must show and the use-case steps it covers, then links the implemented screen. Section 3 lists where the implementation differs from the storyboard and why.

All screenshots use demo mode (`npm run dev:mock`): every name, email and ticket is **synthetic sample data** (reserved `.test` domain), marked "Demo data" in the header.

## 1. Storyboard frames

### Journey A — Student submits and tracks a ticket (UC-01, UC-02, UC-05, UC-03, UC-04)

| # | Frame | Must show (storyboard) | Use case | Implemented screen |
|---|---|---|---|---|
| A1 | Sign in | Email, password, sign-in button; error for wrong credentials; message for a locked account | UC-01 1–3, 3a, 3b | [login](screenshots/j1-01-login-desktop.png) |
| A2 | Student home | Entry points "New ticket" and "My tickets" | UC-01 4 | [dashboard](screenshots/j1-03-dashboard.png) |
| A3 | New ticket | Subject, description, attach file, submit | UC-02 1–3 | [new ticket](screenshots/j1-05-new-ticket-validation.png) |
| A3a | New ticket — errors | Empty required fields highlighted, student stays on the form | UC-02 3a | [validation](screenshots/j1-05-new-ticket-validation.png) |
| A4 | Ticket submitted | Ticket number | UC-02 4–6, 5a | [confirmation](screenshots/j1-07-confirmation.png) |
| A5 | My tickets | List with status (Open, In progress, Answered, Closed); "No tickets yet" + link to New ticket | UC-03 1–2, 2a | [desktop](screenshots/j1-04-my-tickets-desktop.png), [phone](screenshots/m-03-my-tickets-phone.png), [empty](screenshots/e-01-empty-state.png) |
| A6 | Ticket details | Details and history | UC-03 3–4 | [details](screenshots/j1-08-ticket-details.png) |
| A7 | Answered ticket | Reply with its cited source; "resolved" action; follow-up message | UC-04 1–3, 3a | [phone](screenshots/m-04-answered-phone.png) |

### Journey B — Support agent answers with the AI suggestion (UC-01, UC-06, UC-07, UC-09, UC-08)

| # | Frame | Must show (storyboard) | Use case | Implemented screen |
|---|---|---|---|---|
| B1 | Ticket queue | Team's tickets sorted by urgency, then SLA deadline; filters by category and status; "No open tickets" | UC-06 1–3, 2a | [desktop](screenshots/j2-01-queue-desktop.png), [tablet](screenshots/t-01-queue-tablet.png) |
| B2 | Ticket workspace | Ticket text; top 3 articles and a draft reply with its source; useful / not useful | UC-07 1–4, UC-09, 2a | [workspace](screenshots/j2-02-agent-ticket.png) |
| B3 | Edit and send reply | Editable draft, cited source, Send; empty reply blocked with a warning | UC-08 1–4, 3a | [empty reply](screenshots/j2-03-empty-reply.png), [sent](screenshots/j2-04-reply-sent.png) |
| B4 | Wrong category / other team | Correct the category; reassign to the right team | UC-06 3a, UC-08 1a | [workspace side panel](screenshots/j2-02-agent-ticket.png), [other team](screenshots/t-02-other-team.png) |

### Admin frames (UC-10, UC-11, UC-12)

| # | Frame | Must show (storyboard) | Use case | Implemented screen |
|---|---|---|---|---|
| C1 | Knowledge base | Articles list; add / edit / archive with an official source URL; saving blocked without it | UC-10, 3a | Knowledge base page (needs the API) |
| C2 | Settings | Categories with SLA policy; users with role | UC-11, 2a | Users page + Master data tabs (needs the API) |
| C3 | Analytics | Ticket metrics and model results | UC-12 | Analytics page (needs the API) |

Admin screens run against the real API; demo mode covers journeys A and B (the two required journeys).

## 2. Navigation map

```
Sign in ──► Dashboard (cards by role)
              ├─ Student: New ticket ──► Ticket submitted ──► Ticket details ◄── My tickets
              ├─ Agent:   Ticket queue ──► Ticket workspace (suggestion, reply, correct, reassign, close)
              │           Knowledge base (read)
              └─ Admin:   + Analytics, Users, Master data (Teams | Categories | Priorities | SLA policies)
Every page: header (account menu: profile, sign out) + side menu (drawer on phones and tablets)
```

Role guards: a student opening an agent URL, or an agent opening an admin URL, is sent to "Not allowed". After an expired session the user returns to the page they were on after signing in again.

## 3. Differences between the storyboard and the implementation

| # | Storyboard (from the use cases) | Implementation | Reason |
|---|---|---|---|
| 1 | UC-01 step 4: a separate dashboard per role | One dashboard page whose cards depend on the role | Less code to maintain; the side menu already filters by role. Each role still sees only its own entry points (postcondition of UC-01). |
| 2 | UC-02 step 6: show the ticket number | A dedicated confirmation page with the number, status, team and category it was sent to, priority and the expected answer date, plus "View ticket", "Submit another ticket", "My tickets" | The student sees at once that the ticket reached the right team (UC-05). It also prevents double submission when pressing Back. |
| 3 | UC-02 3a: highlight the empty fields | Fields highlighted **and** an error summary at the top that takes the keyboard focus, with one link per field | Screen-reader and keyboard users are told what is wrong and can jump to the field (WCAG 3.3.1, 3.3.3). |
| 4 | UC-02 5a: unclassified ticket goes to the general queue | The confirmation page explains that an agent will review it and send it to the right team | The student would otherwise see "General Support" without knowing why. |
| 5 | UC-03: one list layout | A table on desktop, cards on phones and tablets (below 900 px) | Tables do not fit a 390 px screen; each card keeps number, status, priority, category and date. |
| 6 | UC-03 2a: "No tickets yet" | Also a separate "No tickets match the filters" state with "Clear filters" | An empty search result is different from having no tickets. |
| 7 | UC-04 step 3: mark resolved | A confirmation dialog before closing | Closing cannot be undone by the student; the dialog prevents accidental taps on phones. |
| 8 | UC-06 step 3: filter by category or status | Also priority, team (admins), "Assigned to me", "Not taken", "Needs triage", "Include closed" and a search box | "Needs triage" is how agents find tickets flagged by UC-05 2a; the others came up while testing the queue with many tickets. |
| 9 | UC-07 and UC-08 as consecutive screens | Suggestion and reply editor on the same screen; "Use draft reply" copies the draft and its source into the editor | Fewer page changes for the agent; the draft remains editable (UC-08 extends UC-07). |
| 10 | UC-08 1a: reassign to the right team | Reassign dialog with team and, optionally, an agent of that team; also "Correct category", which moves the ticket automatically | UC-06 3a and UC-08 1a describe the same need; correcting the category is the faster path, reassigning covers the rest. |
| 11 | UC-11: one "Settings" screen | "Users" page and "Master data" page with tabs (Teams, Categories, Priorities, SLA policies) | Different tasks with different lists and filters; one screen became too long. |
| 12 | ERD name "Urgency" | Shown as "Priority" in the interface | Clearer word for students and agents; the API keeps the ERD name. |
| 13 | Not in the storyboard | Student registration, forgot / reset password, accept invitation, profile pages | Needed for the accounts the use cases assume (UC-01 precondition). |
| 14 | Not in the storyboard | Agents of another team get a clear "This ticket belongs to another team" message instead of the ticket | Server-side rule (403) made visible to the user. |
| 15 | UC-04 step 2: the student reads the reply **and its cited source** | The student reads the reply only; the cited article is kept for agents and admins (shown as "Internal source") and is not in the draft or the email | The knowledge base is an internal tool for support staff. |
| 16 | UC-07: one draft from the best article | Each suggested article has its own "Use this answer" button | The agent chooses the most suitable answer instead of always taking the first. |
| 17 | UC-05: every ticket is classified by the AI | The AI can be turned off (`Ai:Enabled`, currently off): new tickets go to triage, every agent sees them in the queue and sorts them; the AI panels are hidden | The AI service is not ready yet; triage keeps tickets flowing. |
| 18 | UC-06 3a: correct the category | Changing the category asks for confirmation and says which team the ticket moves to; if it leaves the agent's team, the agent returns to the queue with a message | Without this, the agent stayed on a ticket they could no longer change. |
