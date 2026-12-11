# Uptime Monitor

A full-stack MERN app that watches websites and APIs, records every check, and automatically opens an incident when a site goes down. When the site recovers, the incident closes, and you can write a postmortem note about what happened.

## Features

- Add, list and delete monitors (name, URL, check interval of 1 to 60 minutes)
- A scheduled job checks every active monitor and saves the result (status, status code, response time)
- Automatic incidents: one incident opens when a site goes down, and it closes when the site recovers. A site that stays down creates only one incident
- Dashboard with total, up and down counts, refreshed every 30 seconds
- Monitor detail page with 24-hour uptime percentage and a response-time chart
- Incidents page with postmortem notes (up to 2000 characters) for resolved incidents
- Validation and clear error messages (bad URL, missing name, invalid id)

## Screenshots

![Dashboard](docs/dashboard.png)
![Monitor detail](docs/detail.png)
![Incidents](docs/incidents.png)

## Technologies

- **MongoDB** (Atlas) with **Mongoose**
- **Express.js** and **Node.js**
- **React** (Vite), **Recharts**, **Axios**, **React Router**
- **node-cron** for scheduled checks
- **Jest** and **Supertest** for tests

## Architecture

```
uptime-monitor/
├── server/
│   ├── src/
│   │   ├── config/db.js            database connection
│   │   ├── models/                 Monitor, Check, Incident
│   │   ├── controllers/            request handling
│   │   ├── routes/                 URL to controller mapping
│   │   ├── services/checker.js     pings URLs, opens and closes incidents
│   │   ├── middleware/errorHandler.js
│   │   ├── app.js                  Express app (no listen, so tests can import it)
│   │   └── server.js               connects DB, starts cron, listens
│   └── tests/                      Jest + Supertest
├── client/
│   └── src/ (pages, components, api)
├── docs/                           screenshots
└── code0-log.md
```

**How it works:** every minute the cron job loads the active monitors that are due, pings each URL (10-second timeout), and saves a `Check`. It compares the new result with the monitor's previous status. A change to down opens an `Incident`, and a change back to up resolves it.

### API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/monitors` | List monitors |
| POST | `/api/monitors` | Create a monitor |
| GET | `/api/monitors/:id` | Monitor, 24h uptime and checks |
| PUT | `/api/monitors/:id` | Update name, url, interval, isActive |
| DELETE | `/api/monitors/:id` | Delete monitor, its checks and incidents |
| GET | `/api/incidents` | List incidents (`?status=` and `?monitor=` filters) |
| PATCH | `/api/incidents/:id/postmortem` | Save postmortem notes |
| GET | `/api/health` | Health check |

## Setup

Requirements: Node.js 18 or newer, and a free MongoDB Atlas cluster.

```bash
git clone https://github.com/lohitha-25/uptime-monitor.git
cd uptime-monitor
```

**Backend**

```bash
cd server
npm install
```

Create `server/.env` (copy `.env.example`):

```
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
```

In Atlas, add your IP under Network Access, and put your database name at the end of the connection string (for example `...mongodb.net/uptime-monitor`).

**Frontend**

```bash
cd client
npm install
```

## Run

Use two terminals.

```bash
# terminal 1
cd server
npm run dev        # http://localhost:5000

# terminal 2
cd client
npm run dev        # http://localhost:5173
```

## Tests

```bash
cd server
npm test
```

10 tests cover monitor create, update and delete, validation errors, malformed ids, unknown routes, and the incident logic (opens once, no duplicates, resolves on recovery).

## Testing and debugging notes

- **Bug found:** two test files shared one database, and one file's cleanup deleted the other's data while they ran in parallel. Fixed with separate name prefixes and `jest --runInBand`.
- **Bug found:** a frontend file held a copy of the wrong component and imported itself. Code0's review caught it, and I replaced the file.
- **Warning fixed:** Mongoose 9 deprecated the `new: true` option, so I switched to `returnDocument: 'after'`.

## Known limitations

- Tests use the real Atlas database (only `TEST_` and `CHECKER_` records, cleaned up after each test). A separate test database would be better.
- One failed check opens an incident immediately, with no retry.
- The 20-monitor limit isn't atomic under simultaneous requests.
- Deleting a monitor and its data isn't transactional.
- Old checks are never deleted.
- Monitors can point at internal addresses such as `localhost`, which would be unsafe on a public deployment.
- No user accounts, so all monitors are shared.

## AI development experience (Code0)

I used the Code0 VS Code extension for five tasks. For each one I read the output, ran my own checks, and decided which suggestions to apply. The full log is in [code0-log.md](code0-log.md).

1. **Monitor model:** Code0 generated the Mongoose schema. I read every field, added `trim` and custom error messages, and tested bad URLs (`ftp://`, `not-a-url`) myself.
2. **Check model review:** Code0 suggested range checks, a compound index and limiting the error text. I applied three and tested bad values.
3. **Controller review:** Code0 gave six suggestions. I applied request-body safety and the empty-update check, and skipped four that my central error handler already covered or that were overkill (listed under limitations).
4. **Dashboard review:** Code0 gave eleven suggestions. I applied four (error vs empty message, array check, clearing stale errors, safe dates) and skipped seven. I tested by stopping the backend.
5. **Incidents and postmortem review:** Code0 found that a component file contained the wrong code and imported itself. I fixed it and tested saving a note across a page refresh.
