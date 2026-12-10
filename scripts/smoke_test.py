r"""End-to-end smoke test through the Vite dev proxy (http://localhost:5173).

Usage (from backend/, both dev servers running): .venv\Scripts\python.exe ..\scripts\smoke_test.py .env
See documentation/05-api-reference.md.
Creates one throwaway learner account (smoke-<random>@example.com).
"""
import http.cookiejar
import json
import secrets
import sys
import time
import urllib.error
import urllib.request

BASE = "http://localhost:5173"
env = dict(line.split("=", 1) for line in open(sys.argv[1], encoding="utf8").read().splitlines() if "=" in line and not line.startswith("#"))

results = []


def check(name, ok, detail=""):
    results.append((name, ok))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail and not ok else ""))


class Client:
    def __init__(self):
        self.jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))

    def csrf(self):
        return next((c.value for c in self.jar if c.name == "csrftoken"), "")

    def call(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(BASE + path, data=data, method=method)
        req.add_header("Content-Type", "application/json")
        req.add_header("X-CSRFToken", self.csrf())
        req.add_header("Referer", BASE + "/")
        try:
            with self.opener.open(req, timeout=20) as r:
                raw = r.read()
                return r.status, (json.loads(raw) if raw and "json" in r.headers.get("Content-Type", "") else raw)
        except urllib.error.HTTPError as e:
            raw = e.read()
            try:
                return e.code, json.loads(raw)
            except Exception:
                return e.code, raw[:200]


# Wait for both servers.
for _ in range(40):
    try:
        urllib.request.urlopen(BASE + "/", timeout=2)
        urllib.request.urlopen(BASE + "/api/health/", timeout=2)
        break
    except Exception:
        time.sleep(0.5)

anon = Client()
s, html = anon.call("GET", "/")
check("Vite serves the app shell", s == 200 and b'id="root"' in html)
s, html = anon.call("GET", "/app/learn/road-safety-basics")
check("Deep link falls back to the app shell (SPA routing)", s == 200 and b'id="root"' in html)
s, body = anon.call("GET", "/api/health/")
check("API health through proxy, database ok", s == 200 and body.get("database") == "ok", body)
s, body = anon.call("GET", "/api/auth/me/")
check("Anonymous /auth/me is refused", s in (401, 403), s)
s, body = anon.call("GET", "/api/plans/")
check("Public plan list", s == 200, body)
s, body = anon.call("GET", "/api/sign-categories/?lang=rw")
check("Public sign categories", s == 200, body)

# ---------------------------------------------------------------- learner
me = Client()
me.call("GET", "/api/auth/csrf/")
email = f"smoke-{secrets.token_hex(4)}@example.com"
password = "Smoke-" + secrets.token_urlsafe(12)
s, body = me.call("POST", "/api/auth/register/", {"email": email, "password": password, "first_name": "Smoke",
                                                   "preferred_language": "en", "track": "beginner", "accept_terms": True})
check("Register learner", s in (200, 201), body)
s, body = me.call("GET", "/api/auth/me/")
check("Session cookie signs the learner in", s == 200 and body.get("email") == email, body)
check("New learner is not premium", s == 200 and not body.get("is_premium"), body)

s, body = me.call("GET", "/api/courses/?lang=en")
courses = body.get("results", body) if isinstance(body, dict) else body
check("Course list", s == 200 and len(courses) >= 1, body)
s, course = me.call("GET", "/api/courses/road-safety-basics/?lang=en")
check("Course detail with lessons", s == 200 and len(course.get("lessons", [])) >= 1, course)
lesson = course["lessons"][0]
s, body = me.call("GET", f"/api/courses/road-safety-basics/lessons/{lesson['slug']}/?lang=en")
check("Lesson detail", s == 200 and body.get("body"), body)
check("Draft content is flagged as unreviewed (dev mode)", s == 200 and ("review_status" in json.dumps(body) or "needs_review" in body), list(body)[:12])
s, body = me.call("POST", f"/api/courses/road-safety-basics/lessons/{lesson['slug']}/progress/", {"action": "complete"})
check("Mark lesson complete", s in (200, 201), body)

s, body = me.call("GET", "/api/assessments/?lang=en")
items = body.get("results", body) if isinstance(body, dict) else body
check("Assessment list", s == 200 and len(items) >= 2, body)
quiz = next(a for a in items if a["kind"] == "practice")
exam = next(a for a in items if a["kind"] == "mock_exam")
s, attempt = me.call("POST", "/api/attempts/", {"assessment": quiz["slug"]})
if s >= 400:
    s, attempt = me.call("POST", "/api/attempts/", {"assessment": quiz["id"]})
check("Start practice attempt", s in (200, 201) and attempt.get("items"), attempt)
leak = any("is_correct" in json.dumps(o) for i in attempt.get("items", []) for o in i.get("options", []))
check("Unanswered options do not reveal the correct answer", not leak)
for item in attempt.get("items", []):
    s, body = me.call("POST", f"/api/attempts/{attempt['id']}/answer/", {"position": item["position"], "option": item["options"][0]["id"]})
    if s >= 400:
        break
check("Answer every question (immediate feedback)", s == 200, body)
s, result = me.call("POST", f"/api/attempts/{attempt['id']}/submit/")
check("Submit practice attempt", s == 200 and result.get("status") != "in_progress", result)
s, again = me.call("POST", f"/api/attempts/{attempt['id']}/submit/")
check("Second submit is refused or idempotent", s in (200, 400, 409), again)

s, body = me.call("POST", "/api/attempts/", {"assessment": exam["slug"]})
if s >= 400 and body.get("code") != "premium_required":
    s, body = me.call("POST", "/api/attempts/", {"assessment": exam["id"]})
check("Mock exam: allowed or clearly gated", s in (200, 201) or body.get("code") == "premium_required", body)

s, body = me.call("GET", "/api/progress/summary/?lang=en")
check("Progress summary", s == 200 and body.get("lessons", {}).get("completed", 0) >= 1, body)
s, body = me.call("POST", "/api/payments/checkout/", {"plan": "premium-monthly"})
check("Checkout honestly reports payments unavailable", s == 503 and body.get("code") == "payments_unavailable", (s, body))
s, body = me.call("GET", "/api/manage/overview/")
check("Learner is refused from the management API", s == 403, s)

# ---------------------------------------------------------------- staff
admin = Client()
admin.call("GET", "/api/auth/csrf/")
s, body = admin.call("POST", "/api/auth/login/", {"email": env["DEV_ADMIN_EMAIL"], "password": env["DEV_ADMIN_PASSWORD"]})
check("Admin login", s == 200, body)
for path in ["overview/", "stats/", "courses/", "lessons/", "topics/", "signs/", "sign-categories/", "questions/",
             "assessments/", "legal-sources/", "legal-references/", "users/", "plans/", "subscriptions/", "payments/", "audit-log/"]:
    s, body = admin.call("GET", f"/api/manage/{path}")
    check(f"Manage GET {path}", s == 200, (s, str(body)[:150]))
s, body = admin.call("GET", f"/api/manage/user-lookup/?search={email[:10]}")
check("User lookup finds the smoke learner", s == 200 and any(u["email"] == email for u in body), body)

s, topic = admin.call("POST", "/api/manage/topics/", {"slug": f"smoke-{secrets.token_hex(3)}", "position": 99,
                                                      "translations": [{"language": "en", "review_status": "draft", "name": "Smoke topic"}]})
check("Create topic with translation", s == 201, topic)
if s == 201:
    s, body = admin.call("PATCH", f"/api/manage/topics/{topic['id']}/", {"translations": [{"language": "en", "review_status": "draft", "name": "Smoke topic 2"}]})
    check("Update topic", s == 200, body)
    s, body = admin.call("DELETE", f"/api/manage/topics/{topic['id']}/")
    check("Delete unused topic", s == 204, body)
s, body = admin.call("GET", "/api/manage/audit-log/?action=delete")
check("Audit log recorded the delete", s == 200 and body.get("count", 0) >= 1, body)

s, body = admin.call("POST", "/api/auth/logout/")
check("Logout", s in (200, 204), body)
s, body = admin.call("GET", "/api/auth/me/")
check("Signed out after logout", s in (401, 403), s)

failed = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
print("Smoke learner left in the database:", email.split("@")[0] + "@…")
sys.exit(1 if failed else 0)
