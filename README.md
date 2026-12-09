# PalaCalculator

A web-based grade calculator, GWA tracker, study planner and goal tracker for college students. Plain HTML, CSS and JavaScript on the front end, Node.js with Express on the back end, and a MySQL / MariaDB database.

A student enters subjects and weighted scores. PalaCalculator shows the current average, the 1.00 to 5.00 grade, the GWA, the score still needed to pass, and which subjects are at risk. It also has a study planner, a goal tracker, and reports with CSV export. Every student sees only their own data, and a new account starts empty.

Project for IT312 System Integration and Architecture, College of Informatics and Computing Sciences, Batangas State University.

---

## 1. What you need

| Requirement | Notes |
|---|---|
| **Node.js 18 or newer** | 22 LTS is recommended. Check with `node -v`. Download from nodejs.org. |
| **pnpm** | Install with `npm install -g pnpm`. Check with `pnpm -v`. |
| **A modern browser** | Chrome or Edge, latest. |
| *Optional:* **MySQL 8 or MariaDB 10.11** | Only for database mode. MySQL Workbench is handy for viewing the data. |

Run every command below from the project folder, the one that contains `package.json`. On Windows you can open that folder in File Explorer, click the address bar, type `cmd` and press Enter. In VS Code, use **Terminal > New Terminal**.

---

## 2. Run it (quick start, no database)

This is the fastest way to see the website. Data is saved in a file, so you do not need to install MySQL.

```bash
pnpm install
pnpm start
```

Then open **http://localhost:3000** in your browser and click **Create a new account**.

You should see this in the terminal:

```
PalaCalculator is running at http://localhost:3000
[config] env=development db=json
```

Leave the terminal open while you use the site. To stop it, click the terminal and press **Ctrl+C**.

In this mode:
- Data is stored in `server/data/db.json`.
- Password reset emails are printed in the terminal instead of being sent.
- Logins reset every time the server restarts, because a temporary secret is used. Set `JWT_SECRET` in `.env` to avoid this.

---

## 3. Run it with MySQL / MariaDB

This is the full system, and what we use for the demonstration.

### Step 1: Create the database and a user

In MySQL Workbench (or any SQL client), open a SQL tab and run:

```sql
CREATE DATABASE calcalculator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'calc'@'localhost' IDENTIFIED BY 'choose-a-password';
CREATE USER 'calc'@'127.0.0.1' IDENTIFIED BY 'choose-a-password';
GRANT ALL PRIVILEGES ON calcalculator.* TO 'calc'@'localhost';
GRANT ALL PRIVILEGES ON calcalculator.* TO 'calc'@'127.0.0.1';
FLUSH PRIVILEGES;
```

Change `choose-a-password` to your own password. The database keeps the name `calcalculator`. It is only an internal identifier, so do not rename it.

### Step 2: Create your settings file

```bash
cp .env.example .env          # macOS / Linux
copy .env.example .env        # Windows (Command Prompt)
```

Open `.env` and set these lines (no spaces around `=`, no quotes around values):

```
DB_DRIVER=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=calc
DB_PASSWORD=choose-a-password
DB_NAME=calcalculator
JWT_SECRET=<a long random string>
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 3: Install, create the tables, start

```bash
pnpm install
pnpm db:schema
pnpm start
```

`pnpm db:schema` should end with:

```
Schema applied to "calcalculator". Tables: assessments, goals, password_resets, subjects, tasks, users
```

The server log should now say `db=mysql`. Open **http://localhost:3000**.

Data already in `server/data/db.json` is not copied into MySQL automatically.

---

## 4. Running it again later

1. Make sure MySQL is running (Windows: press the Windows key, type **Services**, find **MySQL80**, and check it says Running).
2. Open a terminal in the project folder.
3. Run `pnpm start`.
4. Open http://localhost:3000.

You do not need to run `pnpm install` or `pnpm db:schema` again unless the project changed.

---

## 5. Check that everything works

| Check | What you should see |
|---|---|
| Terminal | `PalaCalculator is running at http://localhost:3000` and `db=mysql` |
| http://localhost:3000/api/health | `"status":"ok"`, the database driver (`mysql`), and the mailer mode (`smtp` or `console`) |
| In the app: **Reports**, scroll to the bottom | The **System status** card shows Browser, Express API, Repository and Mailer with green dots |
| Workbench | `USE calcalculator; SELECT email FROM users;` lists your account |

A password in the database starts with `$2b$10$`. That is a bcrypt hash, not the real password.

---

## 6. Password reset email

**Console mode (default).** With `SMTP_HOST` empty, the reset email is printed in the terminal. Look for a line like:

```
http://localhost:3000/#reset=<64 letters and numbers>
```

Paste that link into the browser to open the "Choose a new password" screen. The link works once and expires after 30 minutes.

**Real email (SMTP).** Fill in these lines in `.env`, then restart the server:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=youraddress@gmail.com
SMTP_PASS=your-16-letter-app-password
SMTP_FROM="PalaCalculator <youraddress@gmail.com>"
```

- With Gmail, `SMTP_PASS` must be an **App Password** (Google Account > Security > 2-Step Verification > App passwords), not your normal password.
- Mailtrap (a free test inbox) also works. Copy the host, port, username and password it shows.
- Check `http://localhost:3000/api/health`. The mailer should show `"mode":"smtp"` and `"ok":true`.
- The link in the email points to `APP_URL` (default `http://localhost:3000`), so it only opens on the same computer.
- Keep `.env` private. It holds your passwords and is ignored by Git.

---

## 7. Commands

| Command | What it does |
|---|---|
| `pnpm install` | Downloads the packages (once) |
| `pnpm start` | Starts the website and API on port 3000 |
| `pnpm serve` | Same as `pnpm start` |
| `pnpm db:schema` | Creates the six database tables (safe to run again) |

---

## 8. Settings (`.env`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | `production` makes cookies `Secure` (needs HTTPS) and requires `JWT_SECRET` |
| `APP_URL` | `http://localhost:PORT` | Base URL used in password reset links |
| `JWT_SECRET` | random (dev only) | Signs the login cookie. **Required in production** |
| `DB_DRIVER` | `json` | `json` (file) or `mysql` (MySQL / MariaDB) |
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASSWORD` `DB_NAME` | | Used when `DB_DRIVER=mysql` |
| `SMTP_HOST` `SMTP_PORT` `SMTP_SECURE` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` | | Real email. An empty `SMTP_HOST` means console mode |

---

## 9. Troubleshooting

| What you see | What to do |
|---|---|
| `'pnpm' is not recognized` | Run `npm install -g pnpm`, then open a new terminal. If `npm` is also missing, install Node.js and restart the terminal. |
| `Cannot connect to MySQL at 127.0.0.1:3306` | MySQL is not running. Start **MySQL80** in Services, then run `pnpm start` again. |
| `Access denied for user 'calc'` | `DB_PASSWORD` in `.env` does not match the password you created. Check both, save, and restart. |
| `Unknown database 'calcalculator'` | Run the `CREATE DATABASE` line from section 3 again. |
| `Table ... doesn't exist` or a 500 error after signing up | Run `pnpm db:schema`. |
| `JWT_SECRET must be set in production` | Add `JWT_SECRET` to `.env`, or run with `NODE_ENV=development`. |
| `address already in use` or an `EADDRINUSE` error | The app is already running in another terminal, or another program uses port 3000. Close it, or set `PORT=3001` in `.env`. |
| "Please sign in" after restarting | In JSON mode with no `JWT_SECRET`, logins reset on restart. Set `JWT_SECRET` in `.env`. |
| No reset email arrives | Check the terminal. In console mode the link is printed there. With SMTP, look for `[mailer] failed:` and check the credentials. |
| Changes to `.env` do nothing | Stop the server with Ctrl+C and run `pnpm start` again. `.env` is read only at startup. |
| The browser shows "This site can't be reached" | The server is not running. Start it and keep the terminal open. |
| Too many login attempts | Wait a few minutes. Auth requests are limited per IP address. |

---

## 10. Features

- **Accounts:** sign up, log in, log out, and password reset by emailed link.
- **Subjects:** weighted assessments (name, weight, score, maximum score) with validation.
- **Dashboard:** GWA, academic standing, overall average, semester progress, upcoming tasks and goals.
- **Grade Predictor:** current average, best possible grade, and the score needed on the remaining work.
- **At Risk:** subjects classified as Safe, At risk or High risk.
- **Study Planner:** tasks with type, subject, date and time, with filters and completion.
- **Goal Tracker:** a target GWA and one target grade per subject.
- **Reports:** subject chart, risk breakdown, CSV download, print view, and the System status card.
- **Responsive layout** for phone, tablet and desktop.

The grading scale is 1.00 to 5.00 with 75% as the passing mark.

---

## 11. Architecture

```
Browser (js/views -> js/state.js -> js/storage.js -> js/api.js)
   |  fetch + httpOnly cookie
   v
Express (server/index.js: helmet, morgan, rate limit, explicit static mounts)
   |  routes/*  ->  middleware (requireAuth, validate, errorHandler)
   |  shared code: js/validators.js, js/calculations.js (imported by the server, never copied)
   v
repositories/index.js  --DB_DRIVER-->  jsonRepository | mysqlRepository
   |
services/mailer.js (Nodemailer: SMTP or console)   services/analytics.js   services/csv.js
```

Only `/`, `/css`, `/js` and `/public` are served. The project root, `server/`, `.env` and `.git` are not reachable from the browser.

### Folders

```
.
├── index.html            Page shell
├── css/                  Styles (style.css, responsive.css)
├── js/                   Front end
│   ├── app.js            Starts the app and wires events
│   ├── state.js          Reactive store with optimistic updates
│   ├── storage.js        Data layer (calls the API)
│   ├── api.js            fetch wrapper
│   ├── auth.js           Sign in, sign up, reset helpers
│   ├── calculations.js   Grade formulas (shared with the server)
│   ├── validators.js     Validation rules (shared with the server)
│   └── views/            One file per screen
├── server/
│   ├── index.js          Express app
│   ├── config.js         Reads .env
│   ├── routes/           REST endpoints
│   ├── middleware/       Login check, validation, errors
│   ├── services/         Mailer, analytics, CSV
│   ├── repositories/     JSON and MySQL drivers
│   └── db/               schema.sql and the schema runner
├── server.js             Entry point (pnpm start)
└── .env.example          Settings template
```

---

## 12. API

All endpoints are under `/api`. Errors look like `{ "error": "message" }`. Everything except `health` and `auth/*` needs the login cookie and is scoped to the signed-in user, so another user's ids return 404.

| Method and path | Purpose |
|---|---|
| `POST /auth/signup` `/auth/login` `/auth/logout`, `GET /auth/me` | Session (httpOnly JWT cookie, 7 days) |
| `POST /auth/forgot-password` `{email}` | Always replies 200. Emails a 30-minute single-use link `APP_URL/#reset=<token>` |
| `POST /auth/reset-password` `{token, password}` | Uses the token once |
| `GET /bootstrap` | `{subjects, tasks, goals}` in one call |
| `GET POST /subjects`, `PUT DELETE /subjects/:id` | Subjects and assessments |
| `GET POST /tasks`, `PUT DELETE /tasks/:id`, `PATCH /tasks/:id/toggle` | Study planner |
| `GET POST /goals`, `PUT DELETE /goals/:id` | Goal tracker (one goal per subject) |
| `POST /import` | Imports an old localStorage payload `{subjects, tasks, goals}` |
| `GET /analytics/summary` | Server-side GWA, standing and per-subject risk |
| `GET /reports/grades.csv` | CSV export (safe against spreadsheet formula injection) |
| `GET /health` | `{status, uptime, db, mailer}` |

---

## 13. Database

Six tables, created by `server/db/schema.sql`: `users`, `subjects`, `assessments`, `tasks`, `goals`, `password_resets`.

- Every record belongs to a user, and queries are filtered by the signed-in user.
- Deleting a subject deletes its assessments and goals. Its tasks are kept but become unassigned.
- One account per email, and one goal per subject.
- Passwords are stored as bcrypt hashes. Reset tokens are stored only as SHA-256 hashes.
- The MySQL driver uses a connection pool and parameterized queries.

To look at the data in MySQL Workbench:

```sql
USE calcalculator;
SELECT email, LEFT(password_hash, 7) AS hash_start FROM users;
SELECT name, professor FROM subjects;
```

---

## 14. Security notes

- Passwords are hashed with bcrypt. The login cookie is `httpOnly` and `SameSite=Lax`, and `Secure` in production.
- Login attempts are rate limited per IP, and the "forgot password" reply is the same whether or not the account exists.
- Inputs are validated on the server with the same rules the browser uses.
- Security headers (including a Content Security Policy) are set with Helmet.
- Never commit `.env`. It is listed in `.gitignore`.
- For a real deployment, use HTTPS, set `NODE_ENV=production`, and use a strong `JWT_SECRET`.

---

## 15. Limitations

- Grades are typed in by the student. There is no link to the school's records.
- There is one user role (student), with no admin or instructor portal.
- The GWA is a simple average of grade equivalents, not weighted by units.
- The grading table and the 75% passing mark are fixed in the code.
- There are no reminders or push notifications, and no email verification at sign-up.
- Logging out clears the cookie, but the signed token is not revoked on the server and stays valid until it expires.
- The JSON file driver is for development and is not suitable for many users at once.

---

## 16. Upgrading from the localStorage version

On first sign-in with the same email, the app offers to import any old browser data into your account, then removes it from the browser. Declining keeps it untouched.