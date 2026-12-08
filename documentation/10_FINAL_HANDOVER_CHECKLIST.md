# 10 — Final Handover Checklist

Use this verification checklist at the end of every phase and prior to final project sign-off.

---

## 1. Build, Tooling & Code Quality
- [ ] `npm run typecheck` passes with exit code `0` (`strict: true`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`).
- [ ] `npm run lint` passes with exit code `0` and zero warnings/errors.
- [ ] `npm run build` completes cleanly with production assets emitted to `dist/`.
- [ ] Zero avoidable browser console errors or React runtime warnings during navigation.
- [ ] No unused dependencies, dead code, duplicate UI components, or empty placeholder folders.

---

## 2. Complete Approved Page Inventory Integrity
- [ ] **Module A — Public Website (12 pages):** All approved routes implemented and accessible.
- [ ] **Module B — Citizen Authentication (6 pages):** Login, Mobile Entry, OTP UI, Registration, Personal Info, Welcome complete.
- [ ] **Module C — Citizen Dashboard (22 pages):** Overview, Profile, Family, Documents, Verification, ₹50 Payment/Status/Receipt, Policies, Cards, Claims, Support Tickets, Settings complete.
- [ ] **Module D — Insurance & Scheme Applications (15 pages):** Catalogue, Search/Filters, Eligibility, Multi-step Application, Review, Confirmation, My Applications, Details, Timeline, Additional Docs, Resubmission complete.
- [ ] **Module E — Hospital Finder (5 pages):** Search, Results, Details, Preferred Hospitals, Request Addition complete.
- [ ] **Module F — Admin Portal (12 pages):** Completely separate `/admin/*` route group and `AdminLayout`.
- [ ] **Module G — Super Admin Portal (16 pages):** Completely separate `/super-admin/*` route group and `SuperAdminLayout`.
- [ ] **Module H — Legal & Information Pages (6 pages):** Privacy, Terms, Disclaimer, Refund/Cancellation, Data Protection, Security complete.
- [ ] **Citizen Notifications Excluded:** Verified that no standalone Citizen Notifications module or inbox exists anywhere in routes, nav, or features.

---

## 3. Mandatory Business Rule Compliance (All 14 Rules)
- [ ] **Rule 1–2:** Swasth Bharat Yojna clearly presented as an independent healthcare and insurance assistance platform with zero implied government affiliation.
- [ ] **Rule 3–4:** No unverified insurer partnership claims; no guarantee of insurance approval, coverage, or claim settlement.
- [ ] **Rule 5–6:** ₹50 one-time Member Profile Verification fee clearly separated from insurance premiums, with 30-day completion deadline visible.
- [ ] **Rule 7:** Insurance card issuance displayed strictly as conditional on underwriting, insurer approval, and policy activation.
- [ ] **Rule 8:** Family member relationships strictly enforce `self`, `spouse`, `child`, and `parent`.
- [ ] **Rule 9–11:** Hospital search supports `State → District → 6-digit PIN Code` and direct hospital name; only verified hospitals displayed as verified; zero automatic cashless or insurer-network labels.
- [ ] **Rule 12:** Only verified and owner-approved schemes are displayed as active.
- [ ] **Rule 13:** Admin (`District + Scheme` scope) and Super Admin have strictly separate logins, routes, and layouts.
- [ ] **Rule 14:** Only essential OTP, payment, and security communications appear within their documented workflows.

---

## 4. Strict Frontend-Only Simulation Integrity
- [ ] No backend, database, real API, real OTP dispatch, or live payment gateway code exists.
- [ ] All demo auth, OTP, ₹50 payment, and application state transitions are explicitly labelled as simulations.
- [ ] No fake real-money success receipts or deceptive real insurance approval badges are shown.
- [ ] No fabricated real-world insurer products, government schemes, or hospital network affiliations exist.

---

## 5. Responsive Design & WCAG 2.2 AA Verification
- [ ] Verified across all 7 required widths (`320px`, `375px`, `425px`, `768px`, `1024px`, `1440px`, `1920px`) with zero horizontal overflow.
- [ ] Touch controls meet `>= 44px × 44px` minimum target size.
- [ ] Full keyboard navigation works across menus, tabs, modals, tables, and forms with visible `:focus-visible` states.
- [ ] Color contrast meets WCAG 2.2 AA (`4.5:1` text / `3:1` UI controls) and status is never conveyed by color alone.
- [ ] All forms use React Hook Form + Zod with `aria-invalid` and `aria-describedby` error associations.
