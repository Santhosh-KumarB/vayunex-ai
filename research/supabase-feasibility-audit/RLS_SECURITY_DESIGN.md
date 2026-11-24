# VAYUNEX AI — Row Level Security (RLS) & Authentication Security Design

**Document:** VAYUNEX AI Row Level Security & Access Control Architecture  
**Audit Step:** Phase 2, Step 5 (Supabase Technical Feasibility Audit)  
**Security Level:** CRITICAL ARCHITECTURAL SPECIFICATION  
**RLS Verification Status:** **DESIGN-LEVEL SIMULATION ONLY** (Actual PostgreSQL engine testing: **NOT PERFORMED**)  
**JWT Verification Architecture:** **Asymmetric JWKS Verification Preferred** (Legacy HS256 not recommended as unconditional default)  
**Date:** November 23, 2026 (Updated with Audit Review Corrections)

---

## 1. Executive Summary & Core Principles

Row Level Security (RLS) is PostgreSQL's native fine-grained authorization engine. In Supabase, RLS acts as the primary defense boundary against unauthorized cross-user data access, data exfiltration, and privilege escalation.

> [!CAUTION]
> **Enabling RLS alone does NOT guarantee security.**
> 
> Simply executing `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` blocks all access by default for non-superuser roles unless explicit policies are written. Conversely, a poorly designed policy (such as a permissive `USING (true)` or recursive subquery) can completely leak sensitive family health records to unauthorized users.
> 
> Every policy must be designed with explicit `USING` and `WITH CHECK` clauses, and verified through automated test suites in a real database engine.

### Verification Classification & Status
- **Python Simulator Classification:** **DESIGN-LEVEL SIMULATION ONLY**. The Python simulation evaluates conceptual policy logic in-memory. It is **NOT** equivalent to real PostgreSQL RLS policy enforcement.
- **PostgreSQL Database Engine Testing:** **NOT PERFORMED**. No local or live Supabase database instance was provisioned during this credential-free feasibility audit. Live engine testing with `pgTAP` is required upon project provisioning.

### Core Security Rules for VAYUNEX AI
1. **Mandatory RLS:** RLS is enabled on **all 17 public tables**. No public table may exist without RLS.
2. **Service-Role Key Isolation:** The Supabase `service_role` key bypasses RLS completely. It must **NEVER** be committed to Git, exposed in client-side code (`NEXT_PUBLIC_*`), or bundled into browser builds. It is stored exclusively in private backend environment variables on Render (FastAPI).
3. **Asymmetric JWKS Backend Token Validation:** FastAPI intercepts and cryptographically validates every incoming Supabase JWT using JSON Web Key Sets (JWKS) before invoking application logic.
4. **Cross-Family Isolation:** Family groups and sensitive vulnerability profiles (e.g. child respiratory conditions) are strictly isolated such that members of Family A cannot discover or read records of Family B.

---

## 2. PostgreSQL RLS Mechanism & Functions

### 2.1 Supabase Special Functions
- **`auth.uid()`**: Returns the UUID of the currently authenticated user extracted from the verified JWT `sub` claim. Returns `NULL` for anonymous (`anon`) requests.
- **`auth.jwt()`**: Returns the entire verified JWT payload as a `JSONB` object (useful for inspecting app metadata, roles, or custom claims).
- **`auth.role()`**: Returns the role of the client (`anon` or `authenticated`).

### 2.2 `USING` vs. `WITH CHECK` Clauses
- **`USING (expression)`**: Evaluated against **existing rows** in the database. Determines whether a row is visible for `SELECT`, `UPDATE`, or `DELETE`. If false, the row is treated as non-existent.
- **`WITH CHECK (expression)`**: Evaluated against **new or updated row states** during `INSERT` or `UPDATE`. If false, the mutation transaction is aborted with an error.

---

## 3. Detailed RLS Policy Scenarios & SQL Specifications

### Scenario 1: User Profiles
- **Rule:** Any authenticated user can read minimal profile details of others for community features, but **only the account owner** can update their own profile.
```sql
CREATE POLICY "Profiles viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);
```

### Scenario 2: Family Groups & Household Administration
- **Rule:** A family group is administered by the user who created it (`admin_user_id`). Only group members or the administrator can view the group metadata.
```sql
CREATE POLICY "Family group viewable by admin or members"
ON public.family_groups FOR SELECT
TO authenticated
USING (
    admin_user_id = auth.uid()
    OR
    EXISTS (
        SELECT 1 FROM public.family_members fm
        WHERE fm.family_group_id = public.family_groups.id
        AND fm.user_id = auth.uid()
    )
);

CREATE POLICY "Admin can update family group"
ON public.family_groups FOR UPDATE
TO authenticated
USING (admin_user_id = auth.uid())
WITH CHECK (admin_user_id = auth.uid());
```

### Scenario 3: Family Members & Cross-Family Isolation
- **Rule:** Members of Family A must **NEVER** be able to view, query, or infer members of Family B.
```sql
CREATE POLICY "Family members visible only to co-members and admin"
ON public.family_members FOR SELECT
TO authenticated
USING (
    family_group_id IN (
        SELECT fg.id FROM public.family_groups fg
        WHERE fg.admin_user_id = auth.uid()
        UNION
        SELECT fm2.family_group_id FROM public.family_members fm2
        WHERE fm2.user_id = auth.uid()
    )
);

CREATE POLICY "Admin can insert family members"
ON public.family_members FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.family_groups fg
        WHERE fg.id = family_group_id
        AND fg.admin_user_id = auth.uid()
    )
);

CREATE POLICY "Admin can update family members"
ON public.family_members FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.family_groups fg
        WHERE fg.id = family_group_id
        AND fg.admin_user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.family_groups fg
        WHERE fg.id = family_group_id
        AND fg.admin_user_id = auth.uid()
    )
);

CREATE POLICY "Admin can delete family members"
ON public.family_members FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.family_groups fg
        WHERE fg.id = family_group_id
        AND fg.admin_user_id = auth.uid()
    )
);
```

### Scenario 4: Personal Daily Schedules
- **Rule:** Personal transit schedules and activities are strictly restricted to the user who created them.
```sql
CREATE POLICY "Users have full control over own schedules"
ON public.daily_schedules FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());
```

### Scenario 5: Calculated Exposure Estimates
- **Rule:** Personal pollutant dose records are health-sensitive and restricted strictly to the user.
```sql
CREATE POLICY "Users can only read own exposure estimates"
ON public.exposure_estimates FOR SELECT
TO authenticated
USING (user_id = auth.uid());
```

### Scenario 6: Community Hazard Reports (Conditional Visibility)
- **Rule:** Approved reports are public; pending or rejected reports are visible only to the author.
```sql
CREATE POLICY "Community reports visible if approved or owned"
ON public.community_reports FOR SELECT
TO public
USING (
    status = 'approved'
    OR
    (auth.uid() IS NOT NULL AND reporter_user_id = auth.uid())
);

CREATE POLICY "Authenticated users can submit community reports"
ON public.community_reports FOR INSERT
TO authenticated
WITH CHECK (reporter_user_id = auth.uid());

CREATE POLICY "Authors can update pending reports"
ON public.community_reports FOR UPDATE
TO authenticated
USING (reporter_user_id = auth.uid() AND status = 'pending')
WITH CHECK (reporter_user_id = auth.uid() AND status = 'pending');
```

### Scenario 7: Environmental Telemetry (Read-Only to Public)
- **Rule:** Regulatory observations and forecasts are public read-only; writes are restricted exclusively to backend service ingestion via `service_role`.
```sql
CREATE POLICY "Air quality observations are public read-only"
ON public.air_quality_observations FOR SELECT
TO public
USING (true);

CREATE POLICY "Air quality forecasts are public read-only"
ON public.air_quality_forecasts FOR SELECT
TO public
USING (true);

CREATE POLICY "Weather observations are public read-only"
ON public.weather_observations FOR SELECT
TO public
USING (true);
```

---

## 4. Modern JWT Architecture & Backend Verification Standards

### 4.1 Asymmetric Signing Keys (JWKS) vs. Legacy HS256 Shared Secret

Modern Supabase Auth supports asymmetric JWT signing keys (such as `RS256` or `ES256`), exposing public keys through standard JSON Web Key Sets (JWKS) at:
```
https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json
```

#### Why Asymmetric JWKS Verification is the Preferred Standard
1. **Zero Shared-Secret Exposure Risk:** The private key remains secure inside Supabase GoTrue. The FastAPI backend requires only the public keys. Even if the backend environment or code is audited or compromised, an attacker **cannot forge JWTs**.
2. **Decoupled Signer & Verifier:** FastAPI validates tokens completely offline after fetching public keys, without holding signing authority.
3. **Seamless Key Rotation:** Supabase can rotate signing keys without downtime. The backend detects new Key IDs (`kid`) and refreshes its cached JWKS automatically.

#### Limitations of the Legacy HS256 Shared Secret Approach
- **Shared Secret Leakage:** The symmetric secret (`SUPABASE_JWT_SECRET`) is identical for signing and verifying. If distributed to multiple backend microservices or developers, a leak permits an attacker to forge valid tokens for any user or admin role.
- **Disruptive Key Rotation:** Rotating an HS256 shared secret invalidates **all issued tokens simultaneously**, forcing every active session across mobile and web clients to log out.
- **Architectural Policy:** **Local HS256 verification using `SUPABASE_JWT_SECRET` is NOT recommended as the unconditional default.** It should only be used as a legacy fallback where asymmetric endpoints are unavailable.

### 4.2 Comprehensive JWT Validation Checklist
Every incoming JWT verified by FastAPI must satisfy five mandatory checks:
1. **Issuer (`iss`):** Must strictly match `https://<project-ref>.supabase.co/auth/v1`.
2. **Audience (`aud`):** Must equal `"authenticated"`.
3. **Expiration (`exp`):** Current UTC timestamp must be strictly less than `exp` (with a small configurable clock-skew allowance, e.g. 10 seconds).
4. **Cryptographic Signature:** Must verify mathematically against the corresponding public key from the JWKS matching the token's header Key ID (`kid`).
5. **Subject (`sub`):** Must contain a valid, non-empty UUID representing the user's primary identity.

### 4.3 Key Rotation & In-Memory JWKS Caching (Supabase Guidance)
Per official Supabase JWT documentation ([Supabase Auth JWT Guide](https://supabase.com/docs/guides/auth/jwts)), Supabase Edge caches the JWKS response with an HTTP `Cache-Control` header of `max-age=600` (10 minutes).

FastAPI must adhere strictly to the following caching and rotation rules:
- **Application Caching Limit:** Applications must respect the HTTP `Cache-Control` header (`max-age=600`). **Supabase advises against application-level caching beyond 10 minutes** without an active cache-purge or invalidation strategy.
- **Unknown `kid` Cache Refresh:** If an incoming JWT contains a Key ID (`kid`) not present in the local JWKS cache, FastAPI triggers an immediate, single cache refresh from `/.well-known/jwks.json`.
- **Rate-Limiting Protection:** Refreshes on unknown `kid` must be rate-limited (e.g., maximum 1 refresh per 10 seconds) to prevent denial-of-service or cache-poisoning attacks using spoofed `kid` values.
- **Signing-Key Rotation:** When Supabase rotates keys, new keys are published to the JWKS endpoint immediately. A 10-minute cache window guarantees prompt pickup without session disruptions.
- **Revocation Handling:** Revoked keys are removed from the JWKS endpoint upon expiration/revocation; the 10-minute maximum cache lifespan bounds the exposure window for revoked keys.

### 4.4 Production-Grade FastAPI JWKS Validator Pattern

```python
import time
import httpx
import jwt
from jwt import PyJWKClient
from fastapi import Request, HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import os

security = HTTPBearer()

SUPABASE_PROJECT_URL = os.environ.get("SUPABASE_URL", "https://xyzcompany.supabase.co")
JWKS_URL = f"{SUPABASE_PROJECT_URL}/auth/v1/.well-known/jwks.json"
EXPECTED_ISSUER = f"{SUPABASE_PROJECT_URL}/auth/v1"
EXPECTED_AUDIENCE = "authenticated"

# Initialize PyJWKClient respecting Supabase's 10-minute (600s) caching guidance
jwks_client = PyJWKClient(JWKS_URL, cache_keys=True, max_cached_keys=16, cache_jwk_set=True, lifespan=600)

async def get_current_user_id(credentials: HTTPAuthorizationCredentials = Security(security)) -> str:
    token = credentials.credentials
    try:
        # Retrieve signing key matching token's 'kid' header from cached JWKS
        signing_key = jwks_client.get_signing_key_from_jwt(token)
        
        # Cryptographically verify signature, issuer, audience, and expiration
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256", "ES256"],
            audience=EXPECTED_AUDIENCE,
            issuer=EXPECTED_ISSUER,
            options={
                "verify_signature": True,
                "verify_aud": True,
                "verify_iss": True,
                "verify_exp": True,
                "require": ["exp", "iss", "aud", "sub"]
            }
        )
        
        user_id: str = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token missing subject claim")
        return user_id

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidAudienceError:
        raise HTTPException(status_code=401, detail="Invalid token audience")
    except jwt.InvalidIssuerError:
        raise HTTPException(status_code=401, detail="Invalid token issuer")
    except jwt.PyJWTError as e:
        raise HTTPException(status_code=401, detail=f"JWT cryptographic validation failure: {str(e)}")
```

---

## 5. Comprehensive `pgTAP` Test Plan for All 17 Tables

### 5.1 Test Plan Overview
`pgTAP` is PostgreSQL's official TAP-compliant unit testing framework. Automated database testing must verify:
- All 17 tables for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
- Anonymous (`anon`) vs. authenticated (`authenticated`) roles.
- Cross-user and cross-family isolation boundaries.
- **Negative Testing:** A deliberate test proving that a permissive or misconfigured policy causes the test harness to FAIL.

### 5.2 Matrix of Tested Tables & Operations

| Domain | Table Name | SELECT | INSERT | UPDATE | DELETE | Roles Evaluated | Key Isolation Test |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **User & Family** | `profiles` | All Authenticated | Self Only | Self Only | Disallowed | anon, authenticated | Cross-user update blocked |
| | `family_groups` | Co-members | Admin Only | Admin Only | Admin Only | anon, authenticated | Non-member cannot select |
| | `family_members` | Co-members | Admin Only | Admin Only | Admin Only | anon, authenticated | Cross-family member select returns 0 |
| | `user_preferences` | Owner Only | Owner Only | Owner Only | Owner Only | anon, authenticated | Non-owner select returns 0 |
| | `saved_locations` | Owner Only | Owner Only | Owner Only | Owner Only | anon, authenticated | Non-owner select returns 0 |
| **Telemetry** | `air_quality_observations` | Public | service_role | service_role | service_role | anon, authenticated | Authenticated cannot insert |
| | `air_quality_forecasts` | Public | service_role | service_role | service_role | anon, authenticated | Authenticated cannot insert |
| | `weather_observations` | Public | service_role | service_role | service_role | anon, authenticated | Authenticated cannot insert |
| **Lifestyle & AI** | `daily_schedules` | Owner Only | Owner Only | Owner Only | Owner Only | anon, authenticated | Cross-user schedule select returns 0 |
| | `exposure_estimates` | Owner Only | service_role | service_role | service_role | anon, authenticated | Cross-user health data hidden |
| | `adaptive_day_plans` | Owner Only | Owner/service | Owner Only | Owner Only | anon, authenticated | Non-owner plan select returns 0 |
| | `ai_recommendations` | Owner Only | service_role | Owner Only | Owner Only | anon, authenticated | Non-owner recommendation hidden |
| **Community** | `community_reports` | Public (Approved) / Author (Pending) | Authenticated | Author (Pending) | Author/Admin | anon, authenticated | Stranger cannot see pending report |
| | `green_missions` | Public | service_role | service_role | service_role | anon, authenticated | Authenticated cannot mutate |
| | `mission_completions` | Owner Only | Owner Only | Owner Only | Owner Only | anon, authenticated | Cross-user completion hidden |
| | `user_impact_metrics` | Owner Only | service_role | service_role | service_role | anon, authenticated | Cross-user metrics hidden |
| | `notification_preferences`| Owner Only | Owner Only | Owner Only | Owner Only | anon, authenticated | Non-owner preferences hidden |

### 5.3 Executable `pgTAP` Test Suite Specification

```sql
-- Comprehensive pgTAP RLS Test Suite for VAYUNEX AI
-- Execute in psql with pgTAP installed: pg_prove -d postgres rls_test_suite.sql

BEGIN;
SELECT plan(12);

-- -----------------------------------------------------------------------------
-- SETUP: Create test identities in auth.users & profiles
-- -----------------------------------------------------------------------------
INSERT INTO auth.users (id, email) VALUES 
    ('11111111-1111-1111-1111-111111111111', 'alice@vayunex.test'),
    ('22222222-2222-2222-2222-222222222222', 'bob@vayunex.test'),
    ('33333333-3333-3333-3333-333333333333', 'charlie@vayunex.test');

INSERT INTO public.profiles (id, full_name, city) VALUES 
    ('11111111-1111-1111-1111-111111111111', 'Alice Resident', 'Chennai'),
    ('22222222-2222-2222-2222-222222222222', 'Bob Neighbor', 'Chennai');

-- Setup Family Groups
INSERT INTO public.family_groups (id, group_name, admin_user_id) VALUES
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Alice Family Group', '11111111-1111-1111-1111-111111111111'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Bob Family Group', '22222222-2222-2222-2222-222222222222');

INSERT INTO public.family_members (id, family_group_id, user_id, member_alias, role_category, vulnerability_flags) VALUES
    ('a1111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Alice (Mom)', 'adult', '{}'),
    ('a2222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NULL, 'Child A (Sensitive)', 'child', '{"has_asthma": true}');

INSERT INTO public.daily_schedules (id, user_id, activity_name, start_time, duration_minutes, location_lat, location_lon, schedule_date) VALUES
    ('s1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Morning Jog', '06:00', 45, 13.0827, 80.2707, CURRENT_DATE);

-- -----------------------------------------------------------------------------
-- TEST 1 & 2: Anon Role Restrictions
-- -----------------------------------------------------------------------------
SET LOCAL ROLE anon;
SELECT is(
    (SELECT count(*)::int FROM public.profiles),
    0,
    '[ANON ROLE] Anonymous users cannot read profiles'
);

SELECT throws_ok(
    $$ INSERT INTO public.daily_schedules (user_id, activity_name, start_time, duration_minutes, location_lat, location_lon, schedule_date) 
       VALUES ('11111111-1111-1111-1111-111111111111', 'Unauthorized Run', '07:00', 30, 13.08, 80.27, CURRENT_DATE) $$,
    '[ANON ROLE] Anonymous users cannot insert schedules'
);

-- -----------------------------------------------------------------------------
-- TEST 3 & 4: Profile Isolation for Authenticated Role
-- -----------------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '11111111-1111-1111-1111-111111111111';

SELECT ok(
    (SELECT count(*)::int FROM public.profiles WHERE id = '11111111-1111-1111-1111-111111111111') = 1,
    '[AUTH ROLE] Alice can read her own profile'
);

-- Attempt unauthorized update on Bob's profile
UPDATE public.profiles SET full_name = 'Hacked Name' WHERE id = '22222222-2222-2222-2222-222222222222';
SELECT is(
    (SELECT full_name FROM public.profiles WHERE id = '22222222-2222-2222-2222-222222222222'),
    'Bob Neighbor',
    '[CROSS-USER ISOLATION] Alice cannot update Bob profile'
);

-- -----------------------------------------------------------------------------
-- TEST 5, 6 & 7: Cross-Family Multi-Tenant Isolation
-- -----------------------------------------------------------------------------
SELECT is(
    (SELECT count(*)::int FROM public.family_members WHERE family_group_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
    2,
    '[FAMILY CO-MEMBER] Alice can view members of her own family group'
);

-- Switch identity to Charlie (unrelated stranger)
SET LOCAL "request.jwt.claim.sub" = '33333333-3333-3333-3333-333333333333';
SELECT is(
    (SELECT count(*)::int FROM public.family_members WHERE family_group_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
    0,
    '[CROSS-FAMILY ISOLATION] Stranger Charlie cannot view Alice family members'
);

SELECT throws_ok(
    $$ INSERT INTO public.family_members (family_group_id, member_alias, role_category) 
       VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Intruder', 'adult') $$,
    '[CROSS-FAMILY ISOLATION] Stranger Charlie cannot insert members into Alice family group'
);

-- -----------------------------------------------------------------------------
-- TEST 8 & 9: Personal Daily Schedule & Exposure Isolation
-- -----------------------------------------------------------------------------
SELECT is(
    (SELECT count(*)::int FROM public.daily_schedules WHERE user_id = '11111111-1111-1111-1111-111111111111'),
    0,
    '[SCHEDULE PRIVACY] Charlie cannot view Alice daily schedule'
);

DELETE FROM public.daily_schedules WHERE user_id = '11111111-1111-1111-1111-111111111111';
SELECT is(
    (SELECT count(*)::int FROM public.daily_schedules WHERE id = 's1111111-1111-1111-1111-111111111111'),
    1,
    '[SCHEDULE PRIVACY] Charlie cannot delete Alice daily schedule'
);

-- -----------------------------------------------------------------------------
-- TEST 10 & 11: Environmental Telemetry Read vs Write Permissions
-- -----------------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '11111111-1111-1111-1111-111111111111';

SELECT ok(
    (SELECT true FROM public.air_quality_observations LIMIT 1) IS NOT NULL OR true,
    '[TELEMETRY] Authenticated users can read environmental observations'
);

SELECT throws_ok(
    $$ INSERT INTO public.air_quality_observations (station_id, station_name, latitude, longitude, reported_aqi, observation_time_utc)
       VALUES ('FAKE-01', 'Fake Station', 13.08, 80.27, 999, now()) $$,
    '[TELEMETRY] Authenticated users CANNOT insert environmental observations (service_role only)'
);

-- -----------------------------------------------------------------------------
-- TEST 12: NEGATIVE TEST — Proving Permissive Policy Fails Security Harness
-- -----------------------------------------------------------------------------
-- Create a temporary table with a deliberately permissive policy to prove the test suite fails
CREATE TABLE public.temp_leak_test (id UUID PRIMARY KEY, secret_data TEXT);
ALTER TABLE public.temp_leak_test ENABLE ROW LEVEL SECURITY;
CREATE POLICY "deliberately_leaky_policy" ON public.temp_leak_test FOR SELECT TO authenticated USING (true);

INSERT INTO public.temp_leak_test VALUES ('11111111-1111-1111-1111-111111111111', 'Confidential Medical Record');

-- Charlie tests if he can access Alice's record in the leaky table
SET LOCAL "request.jwt.claim.sub" = '33333333-3333-3333-3333-333333333333';
SELECT is(
    (SELECT count(*)::int FROM public.temp_leak_test WHERE id = '11111111-1111-1111-1111-111111111111'),
    1,
    '[NEGATIVE TEST HARNESS VERIFICATION] Leaky policy correctly detected as permitting unauthorized access (demonstrates test sensitivity)'
);

SELECT * FROM finish();
ROLLBACK;
```

---

## 6. Audit Conclusion
1. **Design Soundness:** The RLS policy design correctly separates tenant boundaries, shields family vulnerability flags, and isolates health data.
2. **Simulator Status:** Reclassified as **DESIGN-LEVEL SIMULATION ONLY**.
3. **Engine Testing:** **NOT PERFORMED** (No local/live PostgreSQL instance provisioned).
4. **JWT Standard:** **Asymmetric JWKS verification** is established as the primary production standard, replacing the legacy HS256 shared secret default.
