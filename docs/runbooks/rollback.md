# Deployment Rollback Runbook

## 1. Frontend (Vercel)
1. Open **Vercel Dashboard → Swasth Bharat Yojna → Deployments**.
2. Locate the last known healthy production deployment.
3. Click **⋯ → Instant Rollback** (takes ~5 seconds).

## 2. Backend (Render)
1. Open **Render Dashboard → Swasth Bharat Yojna Backend → Events / Deploys**.
2. Click **Rollback to this deploy** on the last healthy commit, OR revert via Git:
   ```bash
   git revert <bad_commit_sha>
   git push aniruddha main
   ```
3. Verify `GET https://carenest-08bu.onrender.com/api/v1/health` returns `200 OK` with `database.status: "connected"`.
