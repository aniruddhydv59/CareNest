# Personal Data Breach Notification Runbook (DPDP Section 8(6) & Rule 7)

## 1. Immediate Actions (Without Delay)
1. **Contain:** Revoke compromised JWT sessions (`sessions` collection), rotate affected API keys/secrets, and block suspicious IPs.
2. **Assess Scope:** Identify affected `userId` records, data categories, and whether encrypted storage (`Supabase S3` / `MongoDB Atlas`) was exposed.
3. **Notify Affected Data Principals:** Send plain-language breach notice without delay detailing what occurred, potential impact, protective steps users should take, and Grievance Officer contact (`support.sbyhealthservices@gmail.com`).

## 2. Data Protection Board of India Notification (Within 72 Hours)
1. **Initial Intimation:** Notify the Data Protection Board of India without delay upon confirming a personal data breach.
2. **Detailed Report (≤ 72 Hours, unless extended):**
   - Facts, nature, and root cause of the breach
   - Categories and approximate count of affected citizens & records
   - Containment, mitigation, and remedial measures taken
   - Copy of notice sent to affected citizens
