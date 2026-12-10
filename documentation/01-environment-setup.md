# 01 · Development environment

Last verified: 2026-12-10 on Windows 11 Pro.

## 1. What is installed

| Tool | Version | Notes |
|---|---|---|
| Python (project) | 3.15.3 | Used **only** through `backend\.venv` |
| Python (other) | 3.14.7 | Global install with Django 6.1.4; not used by this project |
| Node.js | 26.7.0 | Even-numbered release, LTS since October 2026 |
| npm | 11.19.0 | |
| Git | 2.53.0 | No global user name/email yet (see §5) |
| PostgreSQL | **not installed** | See §3 |
| Docker | not installed | Not needed |

### Pinned project dependencies

Backend (`backend/requirements.txt`): Django 6.1.4, Django REST Framework 3.18.3,
psycopg 3.3.10 (binary), Pillow 13.0.0, python-dotenv 1.2.4. All of them declare
official support for Python 3.15, and the compiled ones (psycopg-binary, Pillow)
publish `cp315-win_amd64` wheels, so nothing is compiled from source.

Frontend (`frontend/package.json`): React 19.3, Vite 8.4, React Router 8.5,
Tailwind CSS 4.3 (`@tailwindcss/vite`), lucide-react 1.89, oxlint. All are compatible
with Node 26. `npm audit` reports 0 vulnerabilities.

## 2. Why `python -m django --version` failed

There were three `python.exe` files on the PATH:

1. `...\Programs\Python\Python315\python.exe`: Python 3.15. **Django was not installed here.**
2. `...\Microsoft\WindowsApps\python.exe`: a 0-byte Microsoft Store "app execution
   alias". It does not run Python; it prints "Python was not found" and offers the Store.
3. `...\AppData\Local\Python\bin\python.exe`: the newer Python install manager (3.14).

Django 6.1.4 was installed into **3.14**, but `python` resolved to **3.15**. Depending on
PATH order at the time, you got either "No module named django" (3.15) or the
"Python was not found" message from the Store alias.

**The fix is a virtual environment, not PATH editing.** `backend\.venv` is a private
copy of Python 3.15 with exactly the project's packages. Always use it:

```powershell
cd $HOME\OneDrive\Desktop\road-safety-platform\backend
.\.venv\Scripts\Activate.ps1      # prompt now starts with (.venv)
python -m django --version        # 6.1.4
```

If PowerShell refuses to run `Activate.ps1` ("running scripts is disabled"), allow
local scripts for your user once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Optional clean-up: *Settings → Apps → Advanced app settings → App execution aliases*,
turn off **python.exe** and **python3.exe** so the Store stub never intercepts `python`.

In VS Code: `Ctrl+Shift+P` → *Python: Select Interpreter* →
`backend\.venv\Scripts\python.exe`.

## 3. Install PostgreSQL 18

Run in PowerShell. `--interactive` opens the installer's own window so **you** type
the superuser (`postgres`) password. Nobody else needs to know it; write it in your
password manager.

```powershell
winget install --id PostgreSQL.PostgreSQL.18 --source winget --interactive
```

Accept the defaults (port **5432**). Stack Builder at the end is not needed.

Then create the application's own database user, so Django never connects as the
all-powerful `postgres` superuser:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost
```

Inside `psql` (replace the password with a new strong one):

```sql
CREATE ROLE road_safety WITH LOGIN PASSWORD 'choose-a-strong-password' CREATEDB;
CREATE DATABASE road_safety OWNER road_safety ENCODING 'UTF8';
\q
```

`CREATEDB` is there because Django's test runner creates a temporary
`test_road_safety` database for every test run and drops it afterwards.

Finally, put that password in `backend\.env` on the `DB_PASSWORD=` line.

## 4. Run the project

```powershell
# Terminal 1: backend
cd $HOME\OneDrive\Desktop\road-safety-platform\backend
.\.venv\Scripts\Activate.ps1
python manage.py migrate
python manage.py test
python manage.py createsuperuser     # asks for an email and password
python manage.py runserver           # http://127.0.0.1:8000

# Terminal 2: frontend
cd $HOME\OneDrive\Desktop\road-safety-platform\frontend
npm run dev                          # http://localhost:5173
```

Open http://localhost:5173. The setup-check screen should show three green ticks.
Django admin: http://127.0.0.1:8000/admin/ (the path is set by `DJANGO_ADMIN_URL`).

## 5. Git identity (once per computer)

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"   # or your GitHub noreply address
```

## 6. OneDrive note

The project lives in `Desktop\road-safety-platform`, which OneDrive syncs. `node_modules`
and `.venv` hold tens of thousands of small files, and OneDrive may briefly lock a
file while syncing it. If `npm install` or `pip install` ever fails with `EPERM`,
`EBUSY` or "access is denied", pause OneDrive syncing (tray icon → Pause syncing),
rerun the command, then resume. Both folders can always be rebuilt
(`npm ci`, `py -3.15 -m venv .venv` + `pip install -r requirements.txt`), so they
never need restoring from OneDrive.
