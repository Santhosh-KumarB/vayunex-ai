# VAYUNEX AI — Supabase Feasibility Audit Changelog

All notable technical corrections, classification refinements, and architectural additions to the **Supabase Technical Feasibility Audit** (Phase 2, Step 5) are documented in this changelog.

---

## [v1.1.1] — 2026-11-23 (Final Micro-Corrections)

### 1. JWKS Caching Guidance
- **Supabase Edge Cache Alignment:** Replaced the proposed fixed 24-hour JWKS caching policy with official Supabase guidance ([Supabase Auth JWT Guide](https://supabase.com/docs/guides/auth/jwts)).
- **10-Minute Caching Rule:** Documented that Supabase Edge caches the JWKS response with `Cache-Control: max-age=600` (10 minutes) and explicitly advises against application-level caching beyond 10 minutes without an active cache-purge strategy.
- **Key Rotation & Revocation:** Specified that FastAPI must respect the HTTP `Cache-Control` header, execute a rate-limited refresh upon encountering an unknown `kid` in a JWT header, and bound the revocation exposure window to 10 minutes.
- **Code Pattern:** Updated `PyJWKClient` configuration in `RLS_SECURITY_DESIGN.md` to use `lifespan=600`.

### 2. Statutory Subsections of DPDP Act 2023 Section 9
- **Statutory Reference Correction:** Corrected every Section 9 reference across all deliverables to reflect the exact statutory framework of the India Digital Personal Data Protection Act, 2023:
  - **Section 9(1):** Verifiable parental consent before processing any personal data of a child (<18 years).
  - **Section 9(2):** Prohibition on processing of personal data that is likely to cause any detrimental effect on the well-being of a child.
  - **Section 9(3):** Prohibition on tracking or behavioural monitoring of children or targeted advertising directed at children.
- **Child Monitoring Analysis:** Correctly identified that personal particulate exposure estimation and daily transit schedule tracking create statutory concerns under **Section 9(3)** (tracking and behavioural monitoring) rather than Section 9(2).
- **Classification Maintained:** Retained `DPDP_ALIGNMENT_DESIGN_PROPOSED — LEGAL AND OPERATIONAL VALIDATION REQUIRED` and reiterated that synthetic test profiles do not establish compliance for real users.

### 3. Pricing, Quotas & Compute Credits
- **Separation of Platform Base & Compute:** Explicitly separated the $25.00/month Pro platform subscription fee from dedicated compute charges and compute credits.
- **Verified Compute Instance Pricing:**
  - Pro includes **$10.00 / month compute credit**, which covers 1 Micro instance ($10/mo -> $0.00 net).
  - Small compute: **$20.00 / month** (+$10.00 net above credit).
  - Medium compute: **$60.00 / month** (+$50.00 net above credit).
- **Realtime Quota & Overage Clarification:** Detailed that Pro includes **500 concurrent peak connections** and **5 million messages / month**, with overages billed at $10.00 per 1,000 extra peak connections and $2.50 per 1M extra messages.
- **Illustrative Scenario Modeling:** Formally marked the $25–$95 range as an **illustrative scenario, NOT a guaranteed invoice**.
- **Workload Benchmarking Requirement:** Explicitly documented that upgrading to Medium compute is **NOT assumed necessary without empirical workload benchmarks** demonstrating CPU/RAM saturation under production traffic.

---

## [v1.1.0-refined] — 2026-11-23

### 1. Reclassifications & Status Refinements
- **Row Level Security (RLS) Verification:**
  - Reclassified in-memory Python simulator results from "verified policy enforcement" to **`DESIGN-LEVEL SIMULATION ONLY`**.
  - Formally marked live PostgreSQL database engine testing as **`NOT PERFORMED`** due to the credential-free audit constraint.
- **India DPDP Act 2023 Classification:**
  - Removed definitive claims of complete DPDP compliance.
  - Reclassified status to **`DPDP_ALIGNMENT_DESIGN_PROPOSED — LEGAL AND OPERATIONAL VALIDATION REQUIRED`**.
  - Added explicit disclaimer that synthetic test profiles are architectural mockups only and do not establish statutory compliance for real users.
- **Account Deletion & Data Erasure:**
  - Removed claim that database cascading deletions guarantee zero residual personal data.
  - Reclassified status to **`DATABASE CASCADE DELETION DESIGNED — COMPLETE ERASURE NOT VERIFIED`**.
- **PostgreSQL Engine Runtime Version:**
  - Replaced asserted PostgreSQL 15/16 hosted version with **`NOT VERIFIED`**.
  - Documented the runtime inspection command: `SHOW server_version;`.

### 2. Security & RLS Architectural Additions
- **Comprehensive `pgTAP` Test Plan:**
  - Added a formal `pgTAP` test plan specification in `RLS_SECURITY_DESIGN.md` covering all 17 proposed tables across `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
  - Added role isolation tests for `anon` vs. `authenticated` vs. `service_role`.
  - Added cross-user and cross-family multi-tenant isolation assertions.
  - Added a mandatory negative test demonstrating that a deliberately permissive policy causes the security test suite to fail.

### 3. Authentication & JWT Enhancements
- **Asymmetric JWKS Verification as Preferred Standard:**
  - Replaced unconditional local symmetric `HS256` recommendation with **asymmetric JWKS verification** via `/.well-known/jwks.json`.
  - Documented severe limitations of legacy `HS256` (shared secret leakage risk, mass session invalidation on key rotation, lack of signer/verifier decoupling).
  - Authored a production-grade FastAPI validator pattern using `PyJWKClient`.
  - Documented mandatory validation of `iss`, `aud`, `exp`, signature, and `sub`.

### 4. Privacy, Statutory Governance & Multi-Layer Deletion
- **Five-Layer Account Erasure Architecture:**
  - Detailed five distinct erasure workflows: Relational SQL (`ON DELETE CASCADE`), Supabase Storage S3 objects (requires explicit API cleanup), application logs, database backups (7-day retention on Pro), and external AI provider buffers (Gemini API transient logs up to 30 days).

---

## [v1.0.0] — 2026-11-23
- Initial Phase 2, Step 5 Supabase Technical Feasibility Audit submission.
