# Backup & Restore Runbook

## 1. MongoDB Atlas (`carenest`)
- **Automated Backups:** Enable MongoDB Atlas Continuous Cloud Backups (M10+) or scheduled `mongodump` snapshots on M0.
- **Retention:** Keep daily snapshots for 7 days and weekly snapshots for 4 weeks.
- **Manual Snapshot:**
  ```bash
  mongodump --uri="$MONGODB_URI" --archive=carenest-$(date +%F).gz --gzip
  ```
- **Test Restore (Non-Production):**
  ```bash
  mongorestore --uri="$STAGING_MONGODB_URI" --archive=carenest-YYYY-MM-DD.gz --gzip --drop
  ```

## 2. Supabase Object Storage (`carenest-documents`)
- Private bucket storing citizen verification documents (`documents/<userId>/...`).
- **Verification:** Periodically list and spot-check object readability via `@aws-sdk/client-s3` against staging keys.
