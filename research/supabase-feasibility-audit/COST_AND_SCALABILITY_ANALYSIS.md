# VAYUNEX AI — Supabase Cost & Scalability Analysis

**Document:** Supabase Infrastructure Cost & Capacity Modeling  
**Audit Step:** Phase 2, Step 5 (Supabase Technical Feasibility Audit)  
**Target Region:** AWS Mumbai (`ap-south-1`)  
**Pricing Source:** Official Supabase Pricing Documentation (`https://supabase.com/pricing`)  
**Retrieval Date:** November 23, 2026  
**Pricing Policy Clarification:** **$25.00/month is the Pro Tier base subscription fee, NOT a guaranteed fixed monthly invoice.** Total invoices depend on actual resource consumption, compute scaling, optional add-ons, and metered overages.  
**Date:** November 23, 2026 (Updated with Audit Review Corrections)

---

## 1. Official Supabase Pricing, Quotas & Add-Ons Catalog

| Quota / Resource Dimension | Free Tier (\$0 / month) | Pro Tier (\$25 / month base per org) | Additional Usage Rates (Metered Overages) |
| :--- | :--- | :--- | :--- |
| **Active Projects** | Up to 2 projects | Unlimited projects (\$10/mo compute per extra micro instance) | N/A |
| **Inactivity Auto-Pausing** | **Paused after 7 days of database inactivity** | **NO INACTIVITY PAUSING (24/7 uptime)** | N/A |
| **Database Storage** | **500 MB** (Shared CPU) | **8 GB** included | **\$0.125 per GB / month** |
| **Monthly Active Users (MAUs)** | **50,000 MAUs** | **100,000 MAUs** included | **\$0.00325 per additional MAU** |
| **File Storage (Buckets)** | **1.0 GB** (Max 50 MB file size) | **100.0 GB** included (Max 5 GB file size) | **\$0.021 per GB / month** |
| **Data Egress (Bandwidth)** | **5.0 GB / month** | **250.0 GB / month** included | **\$0.09 per GB** |
| **Realtime Peak Connections** | **200 concurrent peak connections** | **500 concurrent peak connections** included | **\$10.00 per 1,000 additional connections** |
| **Realtime Messages** | **2 million messages / month** | **5 million messages / month** included | **\$2.50 per 1M additional messages** |
| **Edge Function Invocations** | **500,000 calls / month** | **2,000,000 calls / month** included | **\$2.00 per 1M additional calls** |
| **Daily Backups** | None (PITR not available) | Daily automated backups with **7 days retention** | Included in Pro base |
| **Compute Credits** | N/A | **\$10 / month compute credit** (covers 1 Micro instance) | Scale-up upgrades billed net of credit |
| **Spend Cap Protection** | Hard-capped at free limits | Enabled by default (caps at plan limits to prevent surprises) | Toggleable to pay-as-you-go |

### 1.1 Compute Instance Sizing, Included Quotas & Optional Add-Ons

The **$25.00/month Pro Plan** separates the base platform subscription from dedicated compute charges and metered overages:
- **Included Compute Credits:** **$10.00 / month** in compute credits, which exactly covers 1 Micro compute instance.
- **Realtime Included Quotas:** Includes **500 concurrent peak connections** and **5 million messages / month**.

| Infrastructure Component | Included in Pro Base (\$25/mo) | Upgrade / Add-On Pricing | Impact on Monthly Invoice |
| :--- | :--- | :--- | :--- |
| **Compute Instance Sizing** | **Micro** (2-core shared, 1 GB RAM): \$10/mo covered by \$10 credit (\$0 net) | **Small** (2-core shared, 2 GB RAM): \$20/mo (+\$10 net above credit)<br>**Medium** (2-core shared, 4 GB RAM): \$60/mo (+\$50 net above credit)<br>**Large** (2-core dedicated, 8 GB RAM): \$110/mo (+\$100 net above credit) | Increases monthly invoice only if workload benchmarks demonstrate CPU/memory saturation on Micro instance. |
| **Realtime Overages** | 500 peak connections & 5M messages/mo included | **\$10.00 per 1,000 extra peak connections**<br>**\$2.50 per 1M extra messages** | Billed only if concurrent client connections exceed 500 or monthly messages exceed 5M. |
| **Custom Domain** | Shared `*.supabase.co` domain | **\$10.00 / month** per project | Optional for branding; adds \$10/mo. |
| **Point-in-Time Recovery (PITR)** | 7-day daily backups | **\$100.00 / month** (continuous WAL archiving up to 7 days) | Enterprise DR add-on; adds \$100/mo. |
| **Dedicated IPv4 Address** | Shared pool IPv4 / IPv6 | **\$4.00 / month** per project | Required for legacy networks; adds \$4/mo. |

---

## 2. Three Scalability Scenarios & Cost Modeling

> [!IMPORTANT]
> **Pricing Disclaimer:** The scenario estimates below differentiate between the **base plan fee**, **included quota utilization**, and **variable costs (overages / add-ons)**. They do not constitute guaranteed fixed vendor invoices.

### Scenario 1: Competition Prototype & Demonstration
- **Target Audience:** Hackathon evaluation, mentors, and live demonstration.
- **Scale Parameters:**
  - Registered Users: **100**
  - Monthly Active Users (MAUs): **100**
  - Daily Active Users (DAUs): **30**
  - Estimated Database Volume: **~65 MB** (17 tables, 100 user profiles, 3 months of Chennai CAAQMS observations).
  - Estimated File Storage: **~150 MB** (50 community report photos @ ~3 MB each).
  - Monthly Bandwidth Egress: **~1.2 GB**.
  - Peak Concurrent Realtime Connections: **~25 concurrent users**.
- **Tier Assessment:**
  - Database Storage: $65\text{ MB} / 500\text{ MB} = 13.0\%$ (Passes on Free Tier)
  - File Storage: $0.15\text{ GB} / 1.0\text{ GB} = 15.0\%$ (Passes on Free Tier)
  - Egress: $1.2\text{ GB} / 5.0\text{ GB} = 24.0\%$ (Passes on Free Tier)
  - MAU: $100 / 50,000 = 0.2\%$ (Passes on Free Tier)
  - Realtime: $25 / 200 = 12.5\%$ (Passes on Free Tier)
- **Cost Calculation:**
  $$\text{Base Monthly Fee: } \$0.00$$
  $$\text{Metered Overages: } \$0.00$$
  $$\mathbf{\text{Estimated Monthly Invoice: }} \mathbf{\$0.00 / \text{month (Free Tier)}}$$
- **Critical Operational Risk & Mitigation:**
  - **Risk:** Free Tier projects automatically pause after 7 consecutive days of database inactivity. If evaluators test the platform during dormancy, database connection timeouts occur.
  - **Mitigation:** Implement an automated scheduled HTTP health check (every 48 hours) or upgrade to Pro (\$25/mo) during evaluation week.

---

### Scenario 2: Small Community Launch (Velachery & Adyar Pilot)
- **Target Audience:** Pilot rollout across 2 residential zones in Chennai with active community reporting.
- **Scale Parameters:**
  - Registered Users: **1,000**
  - Monthly Active Users (MAUs): **1,000**
  - Daily Active Users (DAUs): **350**
  - Estimated Database Volume: **~420 MB** (6 months of hourly CPCB data across 10 stations + user routine logs).
  - Estimated File Storage: **~1.8 GB** (600 community incident reports + green mission proof uploads).
  - Monthly Bandwidth Egress: **~12.0 GB**.
  - Peak Concurrent Realtime Connections: **~120 concurrent connections**.
- **Tier Assessment:**
  - Database Volume (420 MB) approaches the 500 MB Free Tier ceiling.
  - File Storage (1.8 GB) **exceeds** the 1.0 GB Free Tier limit.
  - Inactivity pause is completely unviable for a community application.
- **Recommended Plan:** **Pro Tier (\$25.00 / month base fee)**.
- **Cost Breakdown & Invoice Variability:**
  - Base Subscription: **\$25.00**
  - Compute Sizing (Micro): **\$0.00** (Covered by \$10 compute credit)
  - Database Storage (420 MB / 8 GB included): **\$0.00 overage**
  - File Storage (1.8 GB / 100 GB included): **\$0.00 overage**
  - Egress (12 GB / 250 GB included): **\$0.00 overage**
  - MAU (1,000 / 100,000 included): **\$0.00 overage**
  - Realtime Peak (120 / 500 connections included): **\$0.00 overage**
  - **Estimated Baseline Invoice:** **\$25.00 / month**
  - **Variable Add-On Impact:** If a Custom Domain is added (+\$10) or compute upgraded to Small (+\$10 net), the illustrative monthly invoice becomes **\$35.00–\$45.00 / month**.

---

### Scenario 3: Chennai Municipal Growth Scale
- **Target Audience:** City-wide deployment across Chennai households.
- **Scale Parameters:**
  - Registered Users: **12,000**
  - Monthly Active Users (MAUs): **10,000**
  - Daily Active Users (DAUs): **3,500**
  - Estimated Database Volume: **~4.5 GB** (1 year of continuous 10-station telemetry, 150k exposure records, 50k day plans).
  - Estimated File Storage: **~22.0 GB** (~7,500 community reports and mission photos).
  - Monthly Bandwidth Egress: **~85.0 GB**.
  - Peak Concurrent Realtime Connections: **~450 concurrent connections** (Close to the 500 limit).
  - Monthly Edge Function Invocations: **~350,000**.
- **Tier Assessment:**
  - Database (4.5 GB / 8 GB included), Storage (22 GB / 100 GB included), Egress (85 GB / 250 GB included), and MAU (10,000 / 100,000 included) all fit within Pro included quotas.
  - **Realtime Risk Factor:** At 450 peak connections, unexpected traffic surges or unmounted channel leaks could exceed the 500 included connection quota.
- **Cost Breakdown & Illustrative Invoice Spectrum:**
  - Base Subscription: **\$25.00**
  - Base Resources (within included quotas): **\$0.00 overage**
  - Realtime Overages (if peak surges reach 1,200 connections): **+\$10.00** (Billed at \$10 per 1,000 extra connections)
  - Compute Upgrade Option (Medium instance: \$60 minus \$10 credit): **+\$50.00 net**
  - Custom Domain (optional branding add-on): **+\$10.00**
  - **Illustrative Invoice Spectrum:**
    - Baseline Scenario (Micro compute, Spend Cap on, no overages): **\$25.00 / month**
    - Moderate Scale Scenario (Small compute + Custom domain): **\$45.00 / month**
    - High-Capacity Scenario (Medium compute + Custom domain + 1k Realtime burst): **\$95.00 / month**
  - **Workload Benchmarking Requirement:** **$25–$95 is an illustrative scenario range, NOT a guaranteed invoice.** Crucially, upgrading to Medium compute is **NOT assumed necessary** without actual empirical workload benchmarks proving that Micro or Small compute instances experience CPU or RAM starvation under production traffic.

---

## 3. Database Sizing & Annual Storage Growth Modeling

### Annual Database Row & Storage Growth (10,000 MAU)
| Table Name | Estimated Rows / Year | Avg Row Size | Total Storage / Year |
| :--- | :--- | :--- | :--- |
| `profiles` | 12,000 rows | 500 bytes | 6.0 MB |
| `family_groups` & `members` | 25,000 rows | 400 bytes | 10.0 MB |
| `air_quality_observations` | 10 stations × 24 hrs × 365 days = 87,600 rows | 350 bytes | 30.7 MB |
| `air_quality_forecasts` | 10 stations × 120 hrs × 365 days = 438,000 rows | 280 bytes | 122.6 MB |
| `weather_observations` | 10 stations × 24 hrs × 365 days = 87,600 rows | 250 bytes | 21.9 MB |
| `daily_schedules` | 10,000 users × 12 schedules/mo = 1,440,000 rows | 400 bytes | 576.0 MB |
| `exposure_estimates` | 1,440,000 rows | 300 bytes | 432.0 MB |
| `adaptive_day_plans` | 10,000 users × 4 plans/mo = 480,000 rows | 2,500 bytes (JSONB) | 1,200.0 MB (1.2 GB) |
| `ai_recommendations` | 10,000 users × 8 recs/mo = 960,000 rows | 1,800 bytes (JSONB) | 1,728.0 MB (1.7 GB) |
| `community_reports` | 10,000 rows | 600 bytes | 6.0 MB |
| **Total Core Tables** | **~4.9 million rows** | — | **~4.13 GB / year** |

*Storage Trajectory:* The included 8 GB database allocation accommodates ~1.9 years of unpartitioned operation. Beyond 8 GB, database storage expands at \$0.125 / GB / month (an additional 5 GB costs only \$0.63 / month).

---

## 4. Realtime Connection Hygiene & Leak Mitigation

Supabase Realtime charges **\$10.00 per 1,000 additional concurrent connections** past the included 500 peak limit on Pro. Connection spikes are almost universally caused by **leaked WebSocket channels** on client navigation:

```typescript
// CRITICAL Next.js Clean-up Pattern in useEffect
useEffect(() => {
  const channel = supabase
    .channel('realtime:community_reports')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_reports' }, handleNewReport)
    .subscribe();

  // MANDATORY: Unmount cleanup prevents connection accumulation
  return () => {
    supabase.removeChannel(channel);
  };
}, []);
```

---

## 5. Architectural Recommendations & Cost Control

1. **Prototype Phase:** Deploy on the **Free Tier (\$0/mo)** during development. Set up a lightweight daily synthetic ping to prevent the 7-day dormancy pause.
2. **Evaluation / Demo Phase:** Upgrade to the **Pro Tier (\$25/mo base)** during competition judging to guarantee 100% uptime, eliminate pausing, and activate 7-day daily backups.
3. **Spend Cap Protection:** Keep the Supabase **Spend Cap enabled** initially to prevent accidental overage charges during testing.
4. **Budget Planning:** For post-hackathon municipal scale (10,000 MAU), budget **\$25 to \$95 / month** depending on compute tier upgrades (e.g. Medium compute for heavy PostGIS indexing) and custom domain add-ons.
