# SPONSORIQ — COMPREHENSIVE DATA DICTIONARY
**Dataset:** CampusFest 2025 Sponsorship Acquisition Dataset (`Sponsor Dataset.xlsx`)  
**SHA-256 Checksum:** `12e3db14a56dacb3741b2bc67eeff3e74aff7c9fac0fcf7194800d195608b080`  
**Total Worksheets:** 12 | **Data Entities:** 10 | **Documented Fields:** 87  

---

## 1. Entity Relationship & System Architecture Overview

The sponsorship acquisition data model represents a multi-tiered commercial funnel spanning initial brand sourcing to partner contract confirmation:

```
[Brands] (180)
   ├── [Sponsor contacts] (270) (FK: brand_id)
   │         └── [Sponsor interactions] (953) (FK: contact_id, brand_id, sponsor_campaign_id, owner_id)
   ├── [Sponsor campaigns] (6)
   ├── [Brand qualification] (434 history logs) (FK: brand_id, sponsor_campaign_id)
   └── [Partner opportunities] (58) (FK: brand_id, primary_contact_id, sponsor_campaign_id)
             ├── [Opportunity history] (230 snapshots) (FK: opportunity_id, brand_id, owner_id)
             └── [Sponsor activations] (3 links) (FK: brand_id, opportunity_id, attendee_campaign_id)

[Event] (1) ──── Reference metadata (Dates, Timezone: IST, Currency: INR)
[Targets] (2) ── Target milestones (Launch: 40 qual / 20 confirmed; Revised: 55 qual / 28 confirmed)
```

---

## 2. Table-by-Table Data Dictionary

### 2.1 Table: `Event` (`event.csv`)
Stores the overarching master festival configuration and temporal constraints.
- **Source Sheet:** `Event`
- **Total Rows:** 1 | **Primary Key:** `event_name`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `event_name` | String | No | PK | Fictional festival display name. | `CampusFest 2025` |
| `history_start` | Date (ISO) | No | Dimension | First covered snapshot date for the campaign. | `2025-01-15` |
| `history_end` | Date (ISO) | No | Dimension | Last covered snapshot date for the campaign. | `2025-04-20` |
| `event_starts_at` | DateTime (IST)| No | Temporal | Planned event opening timestamp. | `2025-04-12 10:00:00` |
| `event_ends_at` | DateTime (IST)| No | Temporal | Planned event closing timestamp. | `2025-04-13 20:00:00` |
| `timezone` | String | No | Dimension | Timezone for operational activities. Always `Asia/Kolkata`. | `Asia/Kolkata` |
| `currency` | String | No | Currency | Master currency for all deal amounts. Always `INR`. | `INR` |
| `fictional` | Boolean | No | Flag | Synthetic dataset indicator. | `True` |

---

### 2.2 Table: `Targets` (`targets.csv`)
Tracks baseline and revised sponsorship acquisition targets set by festival management.
- **Source Sheet:** `Targets`
- **Total Rows:** 2 | **Primary Key:** `target_version`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `effective_at` | DateTime (IST)| No | Temporal | Timestamp from which this target revision became active. | `2025-01-15 09:00:00` |
| `qualified_brands_goal` | Integer | No | Metric | Cumulative target count of qualified brand sponsors. | `40` (Launch), `55` (Revised) |
| `confirmed_partnerships_goal` | Integer | No | Metric | Cumulative target count of signed/confirmed partner deals. | `20` (Launch), `28` (Revised) |
| `target_version` | String | No | PK | Name of the plan version (`Sponsor launch plan`, `Sponsor revised plan`). | `Sponsor launch plan` |

*Business Note:* No explicit monetary target is recorded in `Targets`; goals are quantified by qualified brand volume and signed partnership count. Implied target revenue can be benchmarked via average confirmed deal size (~INR 93,333 * 28 = INR 2,613,333).

---

### 2.3 Table: `Brands` (`brands.csv`)
The master account entity representing commercial companies targeted for festival sponsorship.
- **Source Sheet:** `Brands`
- **Total Rows:** 180 | **Primary Key:** `brand_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `brand_name` | String | No | Display | Unique commercial brand name. | `Beardo`, `Skyline Mobility` |
| `industry` | String | No | Category | Commercial industry sector (e.g. FMCG, Grooming, EdTech, Mobility). | `Grooming`, `Mobility` |
| `owner_name` | String | No | Dimension | Lead team member responsible for relationship. | `Kabir Shah`, `Riya Kapoor` |
| `created_at` | DateTime (IST)| No | Temporal | Sourcing/creation timestamp in pipeline. | `2025-01-15 08:00:00` |
| `brand_id` | String | No | PK | Stable unique identifier (`A001` - `A180`). | `A001` |
| `owner_id` | String | No | FK | Identifier of team member (`T01`, `T02`, `T03`). | `T01` |

---

### 2.4 Table: `Sponsor contacts` (`contacts.csv`)
Specific individuals, decision-makers, and marketing leaders representing target brands.
- **Source Sheet:** `Sponsor contacts`
- **Total Rows:** 270 | **Primary Key:** `contact_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `contact_name` | String | No | Display | Full name of corporate sponsor contact. | `Rohan Desai`, `Ishaan Bhat` |
| `job_title` | String | No | Dimension | Professional title/role within the sponsor organization. | `Brand Manager`, `Head of Marketing` |
| `brand_name` | String | No | Dimension | Associated brand display name. | `Beardo` |
| `created_at` | DateTime (IST)| No | Temporal | Record creation timestamp. | `2025-01-15 08:00:00` |
| `contact_id` | String | No | PK | Stable unique identifier (`K0001` - `K0270`). | `K0001` |
| `brand_id` | String | No | FK | Foreign key referencing `Brands.brand_id`. | `A001` |

---

### 2.5 Table: `Sponsor campaigns` (`sponsor_campaigns.csv`)
Structured outreach programs and channels designed to acquire brand sponsors.
- **Source Sheet:** `Sponsor campaigns`
- **Total Rows:** 6 | **Primary Key:** `sponsor_campaign_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `campaign_name` | String | No | Display | Campaign name. | `Brand Discovery Email`, `Warm Partner Introductions` |
| `channel` | String | No | Category | Acquisition channel (`email`, `introduction`, `linkedin`, `web_inbound`). | `email` |
| `objective` | String | No | Dimension | Strategic objective of the outreach initiative. | `Start conversations with relevant consumer brands` |
| `audience` | String | No | Dimension | Target brand persona or sector segment. | `Emerging D2C Brands` |
| `owner_name` | String | No | Dimension | Team lead managing the campaign. | `Kabir Shah` |
| `planned_start_at` | DateTime (IST)| No | Temporal | Planned launch date. | `2025-01-20 09:00:00` |
| `planned_end_at` | DateTime (IST)| No | Temporal | Planned conclusion date. | `2025-04-10 18:00:00` |
| `created_at` | DateTime (IST)| No | Temporal | Campaign record creation timestamp. | `2025-01-15 08:00:00` |
| `sponsor_campaign_id`| String | No | PK | Stable campaign identifier (`SC01` - `SC06`). | `SC01` |
| `owner_id` | String | No | FK | Team lead identifier (`T01`, `T02`, `T03`). | `T01` |

---

### 2.6 Table: `Sponsor interactions` (`sponsor_interactions.csv`)
Granular touchpoints, outreach messages, meetings, and responses between festival team and sponsors.
- **Source Sheet:** `Sponsor interactions`
- **Total Rows:** 953 | **Unique Records:** 950 (3 import retry duplicates) | **Primary Key:** `interaction_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `brand_name` | String | No | Dimension | Brand involved in interaction. | `Beardo` |
| `contact_name` | String | No | Dimension | Individual contact reached. | `Rohan Desai` |
| `campaign_name` | String | No | Dimension | Originating campaign name. | `Brand Discovery Email` |
| `channel` | String | No | Category | Channel used (`email`, `linkedin`, `introduction`, `web_inbound`). | `email` |
| `event_type` | String | No | Category | Lifecycle stage event (`outreach_sent`, `delivered`, `replied`, `meeting_booked`, `meeting_held`, `introduction_received`, `web_inbound`, `opt_out`). | `outreach_sent`, `replied` |
| `outcome` | String | No | Category | Business result (`sent`, `delivered`, `positive`, `neutral`, `scheduled`, `attended`, `introduced`, `interest_submitted`, `not_interested`, `do_not_contact`, `wrong_contact`). | `positive`, `neutral` |
| `summary` | String | No | Narrative | Executive notes or context regarding the touchpoint. | `Initial pitch email sent regarding youth engagement.` |
| `occurred_at` | DateTime (IST)| No | Temporal | Exact timestamp of touchpoint occurrence. | `2025-01-20 10:00:00` |
| `interaction_id`| String | No | PK | Stable interaction ID (`SI00001` - `SI00950`). | `SI00001` |
| `attempt_id` | String | No | Grouping | Sourcing attempt grouping sequence (`SA0001` - `SA0370`). | `SA0001` |
| `origin_interaction_id`| String| Yes | Threading| ID of parent interaction in an interaction thread. | `SI00001` |
| `brand_id` | String | No | FK | Foreign key referencing `Brands.brand_id`. | `A001` |
| `contact_id` | String | No | FK | Foreign key referencing `Sponsor contacts.contact_id`. | `K0001` |
| `sponsor_campaign_id` | String | No | FK | Foreign key referencing `Sponsor campaigns.sponsor_campaign_id`. | `SC01` |
| `owner_id` | String | No | FK | Team member conducting interaction (`T01`, `T02`, `T03`). | `T01` |

---

### 2.7 Table: `Brand qualification` (`brand_qualification_history.csv`)
Audit log of changes to brand qualification status as assessment progresses.
- **Source Sheet:** `Brand qualification`
- **Total Rows:** 434 | **Unique Records:** 433 (1 import retry duplicate) | **Primary Key:** `history_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `brand_name` | String | No | Dimension | Brand name being qualified. | `Beardo` |
| `qualification_status`| String| No | Status | Stage of brand review (`unreviewed`, `engaged`, `qualified`, `dormant`, `unqualified`). | `qualified` |
| `reason` | String | No | Narrative | Justification for qualification status change. | `Confirmed marketing budget for college tier-1 events.` |
| `source_campaign_name`| String| No | Dimension | Campaign that surfaced the qualification signal. | `Brand Discovery Email` |
| `effective_at` | DateTime (IST)| No | Temporal | Snapshot timestamp of status change. | `2025-02-10 14:00:00` |
| `history_id` | String | No | PK | Stable audit entry ID (`BQ0001` - `BQ0433`). | `BQ0001` |
| `brand_id` | String | No | FK | Foreign key referencing `Brands.brand_id`. | `A001` |
| `sponsor_campaign_id` | String | No | FK | Foreign key referencing `Sponsor campaigns.sponsor_campaign_id`. | `SC01` |

*Business Rule:* To determine current qualification status of a brand, select the record with the maximum `effective_at` and `history_id` for that `brand_id`.

---

### 2.8 Table: `Partner opportunities` (`opportunities.csv`)
Commercial sponsorship deals established with qualified brands.
- **Source Sheet:** `Partner opportunities`
- **Total Rows:** 58 | **Primary Key:** `opportunity_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `opportunity_name` | String | No | Display | Unique deal title. | `Beardo Grooming Lounge`, `Skyline Mobility Hub` |
| `brand_name` | String | No | Dimension | Associated brand name. | `Beardo` |
| `primary_contact_name` | String | No | Dimension | Key sponsor contact for the deal. | `Rohan Desai` |
| `originating_campaign_name`| String| No| Dimension | Campaign that sourced the opportunity. | `Warm Partner Introductions` |
| `support_type` | String | No | Dimension | Type of sponsorship (`cash`, `in_kind`, `hybrid`). | `cash` |
| `created_at` | DateTime (IST)| No | Temporal | Opportunity creation timestamp. | `2025-01-21 12:00:00` |
| `opportunity_id` | String | No | PK | Stable opportunity ID (`O001` - `O058`). | `O001` |
| `brand_id` | String | No | FK | Foreign key referencing `Brands.brand_id`. | `A001` |
| `primary_contact_id` | String | No | FK | Foreign key referencing `Sponsor contacts.contact_id`. | `K0001` |
| `sponsor_campaign_id` | String | No | FK | Foreign key referencing `Sponsor campaigns.sponsor_campaign_id`. | `SC02` |

---

### 2.9 Table: `Opportunity history` (`opportunity_history.csv`)
Chronological state transition log tracking commercial value and pipeline stages.
- **Source Sheet:** `Opportunity history`
- **Total Rows:** 230 | **Unique Records:** 228 (2 import retry duplicates) | **Primary Key:** `history_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `opportunity_name` | String | No | Dimension | Deal title. | `Beardo Grooming Lounge` |
| `brand_name` | String | No | Dimension | Associated brand name. | `Beardo` |
| `stage` | String | No | Status | Commercial pipeline stage (`prospecting`, `contacted`, `proposal_sent`, `negotiating`, `partner_confirmed`, `lost`, `withdrawn`). | `partner_confirmed` |
| `proposed_value_inr` | Integer | No | Financial | Active proposal value in INR. Min: 25,000, Max: 250,000. | `150000` |
| `confirmed_value_inr` | Integer | No | Financial | Final agreed sponsorship value in INR. Non-zero ONLY when stage is `partner_confirmed`. | `150000` |
| `owner_name` | String | No | Dimension | Deal owner managing negotiation. | `Riya Kapoor` |
| `effective_at` | DateTime (IST)| No | Temporal | Snapshot timestamp of stage update. | `2025-03-01 11:30:00` |
| `history_id` | String | No | PK | Stable snapshot ID (`OH0001` - `OH0228`). | `OH0001` |
| `opportunity_id` | String | No | FK | Foreign key referencing `Partner opportunities.opportunity_id`. | `O001` |
| `brand_id` | String | No | FK | Foreign key referencing `Brands.brand_id`. | `A001` |
| `owner_id` | String | No | FK | Identifier of deal owner (`T01`, `T02`, `T03`, `T04`). | `T02` |

*Business Rule:* The latest snapshot per opportunity defines the active pipeline state. Aggregate latest confirmed value = INR 2,240,000 across 24 confirmed deals.

---

### 2.10 Table: `Sponsor activations` (`sponsor_activations.csv`)
Cross-functional linkages connecting confirmed sponsor deals to attendee acquisition marketing campaigns.
- **Source Sheet:** `Sponsor activations`
- **Total Rows:** 3 | **Primary Key:** `activation_id`

| Field Name | Data Type | Nullable | Role | Meaning & Business Constraints | Sample Value |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `brand_name` | String | No | Dimension | Confirmed sponsor brand. | `Beardo`, `GameZone`, `Pulse Beats` |
| `opportunity_name` | String | No | Dimension | Name of confirmed deal. | `Beardo Grooming Lounge` |
| `attendee_campaign_name`| String| No| Dimension | Associated attendee marketing campaign. | `Creator Partners`, `College Partnerships` |
| `activation_note` | String | No | Narrative | Disclaimer note regarding association vs causality. | `Sponsor-supported attendee campaign activation. This link records an association; it does not establish incremental visitor impact.` |
| `linked_at` | DateTime (IST)| No | Temporal | Date of activation linkage. | `2025-03-02 12:00:00` |
| `activation_id` | String | No | PK | Stable link ID (`L001` - `L003`). | `L001` |
| `brand_id` | String | No | FK | Foreign key referencing `Brands.brand_id`. | `A001` |
| `opportunity_id` | String | No | FK | Foreign key referencing `Partner opportunities.opportunity_id`. | `O001` |
| `attendee_campaign_id` | String | No | FK | Foreign key referencing `Attendee Dataset.xlsx: Campaigns.campaign_id`. | `C03`, `C07` |

---

## 3. Data Integrity & Mapping Principles

1. **Deduplication Logic:** Ingest raw tables into immutable staging. Deduplicate on primary key (`interaction_id`, `history_id`) to remove identical retry records before loading the processed analytical layer.
2. **Snapshot Materialization:** Maintain point-in-time state tables for both Brand Qualification and Opportunity History to support accurate time-travel querying and prevent future-leakage.
3. **Financial Separation:** Explicitly flag `confirmed_value_inr` as reported contractual deal value, completely distinct from operational cash receipts.
