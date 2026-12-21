# Smart Helpdesk — Web (React)

React + Vite (JavaScript/JSX) + Material UI client for the SmartHelpDesk API.

## Run
1. Start the backend (`SmartHelpDesk.API`, http://localhost:5099).
2. `npm install`
3. `npm run dev` → http://localhost:5173

## Settings
`.env.development` (see `.env.example`):
- `VITE_API_BASE_URL` – backend URL
- `VITE_DEV_PORT` – dev server port (must match the backend `Cors:AllowedOrigins` and `ClientApp:BaseUrl`)

## Screens by role
- **Student**: My tickets, New ticket (with files), ticket page (replies with cited source, follow-up, mark resolved)
- **Agent**: Ticket queue (team, priority, SLA), ticket workspace (AI suggestion, reply with source, category/priority correction, reassign, close), Knowledge base (read)
- **Admin / SuperAdmin**: everything above + Knowledge base editing, Analytics (tickets and AI models), Users, Master data

## Folders (src)
- `pages` – one component per route (auth, profile, users…)
- `components` – reusable UI (layout, common, users dialogs/filters)
- `styles` – MUI theme and global CSS
- `assets` – images and icons
- `config` – app settings, route paths, roles
- `services` – API client (axios) and one service per backend controller
- `context` – auth and notification state
- `routes` – router and route guards
- `hooks` – form helper and API loading hooks
