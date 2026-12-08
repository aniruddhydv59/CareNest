# 01 — Project Overview

## 1. Platform Identity & Mission

**Swasth Bharat Yojna** is an independent healthcare and insurance assistance platform frontend designed to help citizens explore insurance options, manage household member profiles, complete member profile verification workflows, discover verified hospital information, and submit or track assistance applications.

> **Independence Disclosure:** Swasth Bharat Yojna is an independent healthcare and insurance assistance platform. It is **not** affiliated with, endorsed by, or acting on behalf of any government authority, public agency, or insurance regulator.

---

## 2. Target User Personas

| Persona | Portal Scope | Primary Goals |
|---|---|---|
| **Public Visitor** | Public Website & Legal Pages | Understand Swasth Bharat Yojna workflows, compare informational insurance plans, review verified scheme summaries, search verified hospitals, and read legal/compliance terms. |
| **Citizen** | Citizen Auth & Citizen Dashboard | Register/login via mobile OTP simulation, manage family members (`self`, `spouse`, `child`, `parent`), upload documents, complete the ₹50 Member Profile Verification fee simulation within 30 days, submit/track scheme applications, view policies/cards (when conditionally issued), and manage preferred hospitals or support tickets. |
| **Admin** | Separate Admin Portal | Review assigned applications and member verification queues strictly scoped to assigned **District + Scheme**, request additional documents, and record approve/reject/correction decisions. |
| **Super Admin** | Separate Super Admin Portal | Manage admins and District + Scheme assignments, govern scheme verification and owner approval, verify hospital records, oversee applications/payments/audit logs, and configure platform settings. |

---

## 3. Non-Negotiable Business Rules

All Phase 0–7 implementations must preserve these 14 platform rules without exception:

1. **Independent Platform:** Swasth Bharat Yojna is an independent healthcare and insurance assistance platform.
2. **No Government Affiliation:** Never imply government affiliation, endorsement, or official agency status.
3. **No Unverified Insurer Partnerships:** Never represent or imply an insurer partnership without verified evidence.
4. **No Outcome Guarantees:** Never guarantee insurance approval, policy coverage, or claim settlement.
5. **Separate ₹50 Verification Workflow:** The ₹50 one-time **Member Profile Verification** workflow is strictly separate from insurance premium payments.
6. **30-Day Verification Deadline:** Member profile verification must be completed within **30 days** from successful registration payment.
7. **Conditional Insurance Card Issuance:** Insurance card issuance is conditional on required underwriting, insurer approval, and actual policy issuance/activation.
8. **Family Member Relationships:** Family management supports strictly `self`, `spouse`, `child`, and `parent`.
9. **Hospital Search Criteria:** Hospital search supports `State → District → 6-digit PIN Code` and direct `hospital-name` search.
10. **Verified Hospital Display:** Only verified hospital information may be presented as verified.
11. **No Automatic Cashless/Network Labels:** Never automatically label any listed hospital as cashless or insurer-network.
12. **Owner-Approved Schemes Only:** Scheme information must be verified and owner-approved before being represented as an active real scheme.
13. **Role & Interface Separation:** Admin and Super Admin are strictly separate roles with completely separate route groups and layouts.
14. **No Standalone Citizen Notifications Module:** Citizen Notifications must not be added as a separate feature module. Preserve only essential **OTP**, **payment**, and **security** communications inside their documented workflows.

---

## 4. Strict Frontend-Only Scope & Simulation Policy

Swasth Bharat Yojna Phase 0+ delivers **exclusively a client-side React frontend**:

- **Out of Scope:** Backend APIs, databases, real SMS/OTP delivery, real payment gateways, real insurer underwriting, real policy/card issuance, real document storage/submission, and production hosting.
- **Simulation Labelling:** Every authentication, OTP, ₹50 payment, receipt, and status-transition flow uses local mock state clearly labelled as a **Frontend-Only Simulation**.
- **No Deceptive UI:** The interface must never claim or imply that a simulated payment processed real money or that an application received real insurance underwriting approval.
- **No Fabricated Real-World Entities:** Do not invent real-world insurance products, government schemes, insurer tie-ups, or hospital network claims.
