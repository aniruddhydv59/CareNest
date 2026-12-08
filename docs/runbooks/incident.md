# Incident Response & Post-Incident Review Runbook

## 1. Severity Levels
- **SEV-1 (Critical):** Site down, login/OTP broken, payment webhook failing, or data exposure.
- **SEV-2 (High):** Document upload failure, Admin/Super Admin portal degraded, elevated 5xx rate.

## 2. Immediate Triage
1. Check `GET /api/v1/health/live` (process) and `GET /api/v1/health` (MongoDB connectivity).
2. Check Render logs (filter by `X-Request-Id` header from failing response) and Vercel deployment status.
3. If caused by a recent deploy, execute `docs/runbooks/rollback.md` immediately.

## 3. Post-Incident Review Template
- **Date & Duration:**
- **Impact:** (Affected portals / users)
- **Root Cause:**
- **Mitigation & Rollback:**
- **Action Items (with owner & due date):**
