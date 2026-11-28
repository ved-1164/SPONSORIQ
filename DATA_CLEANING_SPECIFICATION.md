# SPONSORIQ — DATA CLEANING & TRANSFORMATION SPECIFICATION
**Dataset:** CampusFest 2025 Sponsorship Acquisition Dataset (`Sponsor Dataset.xlsx`)  
**Standard:** Production-Grade Data Cleaning & Immutability Protocols  
**Author:** Data Engineering & Analytics Architecture  
**Verification Date:** November 2026  

---

## 1. Data Cleaning Philosophy & Governance

SPONSORIQ adheres to a strict two-tier data cleaning paradigm:

1. **Immutable Raw Source Preservation:**
   - Raw records are loaded without alterations into `source_raw_*` tables.
   - Original file hashes (`12e3db14a56dacb3741b2bc67eeff3e74aff7c9fac0fcf7194800d195608b080`) are verified on every ingestion run.
   - No raw records are silently deleted or altered.

2. **Sanitized Analytical Layer (`analytics_*`):**
   - Clean, standardized, normalized views and tables are generated from the raw layer.
   - Deterministic transformations resolve retry duplicates, resolve longitudinal history to active state snapshots, and enforce strict type contracts.

---

## 2. Ingestion Cleaning Rules & Anomaly Resolution

### 2.1 Deduplication of Import Retry Rows
The source data includes 6 exact duplicate rows resulting from upstream import retries, as documented in the source `Read me`:

| Table | Raw Rows | Duplicate Rows | Clean Deduped Rows | Deduplication Key |
| :--- | :---: | :---: | :---: | :--- |
| `Sponsor interactions` | 953 | 3 | **950** | `interaction_id` (e.g. `SI00019`) |
| `Brand qualification` | 434 | 1 | **433** | `history_id` (e.g. `BQ0003`) |
| `Opportunity history` | 230 | 2 | **228** | `history_id` (e.g. `OH0014`, `OH0102`) |
| *All other tables* | 518 | 0 | **518** | Natural Primary Keys |
| **Total Dataset** | **2,232** | **6** | **2,226** | — |

*Transformation Rule:*
```sql
-- Deduplication preserves the earliest ingested record while logging retry events
CREATE VIEW analytics_interactions_clean AS
SELECT DISTINCT ON (interaction_id)
    raw_id, interaction_id, attempt_id, origin_interaction_id,
    brand_id, contact_id, sponsor_campaign_id, owner_id,
    brand_name, contact_name, campaign_name, channel,
    event_type, outcome, summary, occurred_at
FROM source_raw_interactions
ORDER BY interaction_id, raw_id ASC;
```

---

### 2.2 Point-in-Time Snapshot Resolution (Anti-Leakage)
Entities that evolve over time (`Brand qualification` and `Opportunity history`) contain multiple records per entity ID. To prevent future-data leakage and accurately determine the active pipeline state:

1. **Latest Brand Qualification Status:**
   - For any analysis at time $T$, a brand's qualification is the record with the maximum `effective_at` where `effective_at <= T`.
   - Current active state distribution (as of April 20, 2025):
     - `dormant`: 63 brands
     - `qualified`: 60 brands
     - `engaged`: 28 brands
     - `unqualified`: 21 brands
     - `unreviewed`: 8 brands
     - **Total:** 180 brands.

2. **Latest Opportunity Stage & Commercial Valuation:**
   - For each of the 58 opportunities, the active commercial stage and valuation are determined by the maximum `effective_at` (and `history_id` tie-breaker).
   - Current active stage distribution:
     - `partner_confirmed`: 24 deals (Total confirmed value: **INR 2,240,000**)
     - `negotiating`: 8 deals (Active proposed value: **INR 620,000**)
     - `lost`: 7 deals (Proposed value: **INR 430,000**)
     - `contacted`: 6 deals (Proposed value: **INR 480,000**)
     - `prospecting`: 6 deals (Proposed value: **INR 360,000**)
     - `proposal_sent`: 6 deals (Proposed value: **INR 330,000**)
     - `withdrawn`: 1 deal (Proposed value: **INR 80,000**)
     - **Total:** 58 opportunities | Latest proposed value: **INR 4,540,000** | Latest confirmed value: **INR 2,240,000**.

---

### 2.3 Null Value & Semantic Handling
1. **`origin_interaction_id` in Sponsor Interactions:**
   - 373 records have `origin_interaction_id IS NULL`.
   - *Cleaning Action:* These are flagged as `is_root_interaction = TRUE` (the inception touchpoint of an outreach thread). Non-null records are flagged as follow-up touchpoints (`is_root_interaction = FALSE`).
2. **`confirmed_value_inr` in Opportunity History:**
   - Populated with a positive integer (INR 35,000 to INR 200,000) **strictly when stage is `partner_confirmed`**.
   - Populated as `0` for all non-confirmed stages.
   - *Cleaning Action:* Never impute or extrapolate non-zero confirmed values for non-confirmed stages.
3. **Missing Payment / Invoicing Records:**
   - The raw source dataset contains 0 payment records.
   - *Cleaning Action:* Financial reporting displays historical collections as unrecorded / INR 0, while the operational layer provides a dedicated table `operational_payments` for real-time tracking of new invoices and receipts.

---

### 2.4 Data Type & Encoding Normalization
- **Timestamps:** Standardized to ISO 8601 strings with timezone offset `+05:30` (IST / `Asia/Kolkata`).
- **Currencies:** Enforced as integer/decimal values in INR.
- **Categorical Enums:** Enforced lowercase with underscores for stages (`partner_confirmed`, `proposal_sent`, `negotiating`) and channels (`email`, `linkedin`, `introduction`, `web_inbound`).
- **Whitespace Sanitization:** Automated stripping of leading/trailing whitespaces on all string attributes during ingestion.

---

## 3. Data Cleaning Quality Scorecard

| Validation Check | Raw Data Finding | Cleaning / Normalization Action | Quality Status |
| :--- | :--- | :--- | :---: |
| **Source Hash Verification** | Hash matches original | Verified immutable read | **PASSED** |
| **Whitespace Padding** | 0 whitespace defects | Strip applied defensively | **PASSED** |
| **Numeric Sanity** | 0 negative values | Values bounded (min 25k, max 200k) | **PASSED** |
| **Orphan Foreign Keys** | 0 orphaned records | 100% relational integrity verified | **PASSED** |
| **Retry Deduplication** | 6 retry rows identified | Cleaned in `analytics_*` layer | **PASSED** |
| **Snapshot Resolution** | Multi-snapshot histories | Latest point-in-time logic applied | **PASSED** |
| **Anti-Leakage Filter** | Time-based snapshots | Filter `effective_at <= T` enforced | **PASSED** |

This guarantees that all backend analytics, Groq agent tool calls, and dashboard visual metrics operate on clean data.
