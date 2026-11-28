# SPONSORIQ — ASSIGNMENT REQUIREMENTS SPECIFICATION
**Competition:** RISA Growth APM Assignment  
**Track:** Challenge B — Sponsorship Growth: Maximize Sponsorship Cash Collected Before the Festival  
**Product Name:** SPONSORIQ — AI-Powered Sponsorship Growth Intelligence Platform  
**Target Event:** CampusFest 2025 (Fictional two-day college festival, 12–13 April 2025, Tier 1 Indian Metro, Currency: INR)  
**Date of Audit & Requirements Formulation:** November 2026

---

## 1. Executive Summary & Problem Statement

In collegiate and institutional festival management, sponsorship acquisition is typically plagued by fragmented outreach, static spreadsheets, opaque pipelines, uncoordinated team efforts, and an inability to convert verbal commitments into actual cash collections before event kickoff. 

The **RISA Growth APM Challenge B** requires designing and building a competition-grade **Sponsorship Growth Center**: an intelligent, operational command center that enables a festival sponsorship team to:
1. Maximize qualified brand acquisition and signed deals.
2. Monitor targets versus actuals across campaigns, stages, and owners.
3. Diagnose bottlenecks and prioritize high-yield brand opportunities.
4. Execute coordinated team follow-ups and track tasks dynamically.
5. Bridge the gap between confirmed verbal/contractual commitments and actual collected cash.
6. Leverage an embedded **AI Growth Analyst & Copilot** powered by the **Groq API** (Llama 3 / Mixtral models with tool/function calling) to diagnose performance, run simulations, and recommend grounded actions.

---

## 2. Evaluation Criteria & Weight Breakdown

From the official RISA Growth APM rubric (Page 4 of the assignment), evaluation is weighted across 6 explicit pillars:

| Pillar | Weight | Core Evaluation Focus | SPONSORIQ Architectural Commitment |
| :--- | :---: | :--- | :--- |
| **1. Ambition & Quantitative Reasoning** | **20%** | Evidence-backed growth targets, sponsor selection criteria, mathematical funnel mechanics, realistic base case vs ambitious stretch potential. | Rigorous funnel modeling from 180 brands → 370 attempts → 131 replies → 60 qualified → 58 opportunities → 24 confirmed deals. Scenario forecasting (Conservative, Base, Stretch). |
| **2. Creative Ideas, Prioritization & Tradeoffs** | **20%** | Five differentiated strategic initiatives, informed bets, realistic constraints, incremental contribution estimates, and clear justification for deprioritizing alternatives. | Prioritization Framework (ICE / RICE weighted by conversion velocity and deal size) with 5 distinct strategy bets and explicit negative bets (what we reject and why). |
| **3. Experimentation & Adaptability** | **15%** | Leading indicators, early warning signals, measurable scale/change/stop thresholds, and rapid corrective action loops. | Pipeline bottleneck detection, stall warnings (>14 days without interaction), what-if revenue simulation, and automated scale/pivot/stop triggers. |
| **4. Dashboard & Management Functionality** | **20%** | Accurate funnel analytics, dynamic campaign & task tracking, persistent state updates, and a closed-loop insight-to-action workflow. | Real-time React 18 + Vite + Tailwind CSS dashboard inspired by **RISA Labs OS** (`risalabs.ai`), PostgreSQL/Supabase persistence, Kanban pipeline, task manager. |
| **5. Embedded AI Chatbot Utility** | **20%** | Grounded answers using live data, deterministic calculation delegation, actionable diagnosis, human-in-the-loop task creation, honest handling of uncertainty and missing data. | Groq API tool-calling agent with strict deterministic backend calculation tools, write-action approval cards, conversation memory, and zero hallucination. |
| **6. Ownership & Communication** | **5%** | Transparent documentation of decisions, data sources, setup instructions, architecture, testing, and limitations. | Comprehensive markdown deliverables (`ASSIGNMENT_REQUIREMENTS.md`, `DATA_DICTIONARY.md`, `DATA_INTEGRITY_REPORT.md`, `ARCHITECTURE.md`, `PROJECT_STATUS.md`). |

---

## 3. Scope & Core Requirements Breakdown

### 3.1 Part 1 — Growth Strategy (3 Slides Deliverable)
The assignment requires a 3-slide strategy document accompanying the working software:
- **Slide 1: How High Can You Aim?**
  - Target audience/sponsor segmentation and motivations (EdTech, FMCG, Beverage, Fintech, Consumer Tech).
  - Mathematical acquisition funnel: Outreach Attempts → Delivered → Replied → Qualified → Proposals → Negotiations → Signed Deals → Cash Collected.
  - Realistic Base Case Target vs Ambitious Stretch Target.
  - Evidence-backed justification derived from historical CampusFest 2025 performance.
- **Slide 2: Where Will You Place Your Bets?**
  - Propose and rank 5 distinct high-yield strategic initiatives.
  - For each: concept, incremental contribution to target, required budget/headcount, timeline, test method, and KPIs.
  - Explicit tradeoffs: Which 3-5 ideas are deprioritized or rejected, with sound rationale.
- **Slide 3: How Will You Know What’s Working?**
  - Critical variables, failure risks, and leading indicators.
  - Measurable thresholds to scale, change, or stop each initiative.
  - Dynamic adaptation loops using the SPONSORIQ command center and AI agent.

### 3.2 Part 2 — The Growth Center (Working Software Application)
The application must serve as the real-time operational operating system for the sponsorship team:
1. **Measure Performance:**
   - Track targets vs actuals (Launch Plan: 20 partners, 40 qualified; Revised Plan: 28 partners, 55 qualified).
   - Real-time pipeline velocity, unweighted vs weighted pipeline value, confirmed value (INR 2,240,000 across 24 confirmed partners), and target gap.
2. **Diagnose Performance:**
   - Campaign-level ROI and conversion rates (Email vs LinkedIn vs Inbound vs Creator Referrals).
   - Stage drop-off analysis and bottleneck identification.
   - Owner workload distribution (Kabir Shah vs Riya Kapoor vs Nisha Rao vs Meera Iyer).
3. **Support Decisions:**
   - Explainable brand prioritization engine (scoring based on qualification recency, engagement, ticket size).
   - What-if revenue scenario simulator (deal loss, outreach surges, conversion improvements).
4. **Manage Execution:**
   - Kanban deal pipeline with drag-and-drop stage updates.
   - Task manager with brand/campaign/opportunity associations, due dates, priorities, and audit logging.
   - Synchronized analytics where operational updates update KPIs without mutating historical records.
5. **Payment Collection Tracker:**
   - Dedicated collection workflow tracking confirmed values, invoices generated, cash received, and outstanding balances.
   - Honest reporting of historical collections (0 recorded in raw source) vs operational cash logged by team.
6. **Embedded AI Growth Analyst & Copilot (Groq API):**
   - Natural language interaction grounded strictly in backend application data via tool calling.
   - Human-in-the-loop approval workflow for mutating actions (creating tasks, logging follow-ups, updating stages).
   - Clear acknowledgment when the data cannot answer a question (e.g. historical bank transfers or causal attendee uplift).

---

## 4. Constraints, Boundaries & Data Integrity Principles

1. **Strict Immutability of Source Data:**
   - The raw source files (`Datasets/Sponsor Dataset.xlsx` and `Datasets/Attendee Dataset.xlsx`) must remain unmodified.
   - Source SHA-256 hashes must be verified and logged.
   - Historical records are read-only; all mutations occur in a distinct operational database layer.
2. **Non-Fabrication of Historical Financials:**
   - The raw dataset contains `proposed_value_inr` and `confirmed_value_inr` in `Opportunity history`. It does **not** contain invoices, bank receipts, or cash payments.
   - SPONSORIQ explicitly identifies that historical cash collections cannot be established from the raw files, preventing misleading metrics.
3. **Deterministic Backend Authority:**
   - The LLM (Groq) must **never** perform mathematical calculations, aggregations, or statistical scores independently.
   - All KPIs, scores, conversion rates, and forecasts are computed deterministically by FastAPI backend services and passed to Groq as structured tool outputs.
4. **UI Design Standard:**
   - Direct design alignment with **RISA Labs** (`https://risalabs.ai/`), featuring high-density telemetry, slate/obsidian palette, electric emerald and teal accents, glassmorphic cards, and clean neo-grotesque typography.

---

## 5. Summary of Key Entities in CampusFest 2025 Dataset

From our verification of the uploaded `Sponsor Dataset.xlsx`:
- **Event:** CampusFest 2025, 12–13 April 2025, IST (Asia/Kolkata), Currency: INR.
- **Targets:**
  - Launch Plan (15 Jan 2025): 40 Qualified Brands, 20 Confirmed Partnerships.
  - Revised Plan (15 Mar 2025): 55 Qualified Brands, 28 Confirmed Partnerships.
- **Brands:** 180 synthetic brands across FMCG, EdTech, Consumer Tech, Apparel, etc.
- **Sponsor Contacts:** 270 identified decision makers.
- **Sponsor Campaigns:** 6 distinct acquisition channels (SC01: Email, SC02: Warm Intros, SC03: LinkedIn, SC04: Inbound, SC05: Creator Referrals, SC06: Revival).
- **Sponsor Interactions:** 953 logged events (3 exact import retry duplicates, 950 unique interactions, 370 outreach attempts).
- **Brand Qualifications:** 434 audit history records (1 retry duplicate, 433 unique; 60 brands currently qualified).
- **Partner Opportunities:** 58 commercial opportunities created.
- **Opportunity History:** 230 historical stage transitions (2 retry duplicates; 24 confirmed partnerships worth INR 2,240,000).
- **Sponsor Activations:** 3 confirmed cross-links to attendee acquisition campaigns.

This foundation establishes the requirements and audit criteria for building SPONSORIQ.
