# SPONSORIQ — AI-Powered Sponsorship Growth Intelligence Platform
**Competition:** RISA Growth APM Competition | Challenge B: Sponsorship Growth  
**Target Event:** CampusFest 2025 (Fictional 2-Day College Festival, 12–13 April 2025, Tier 1 Indian Metro, Currency: INR)  
**UI Reference:** Inspired by **[RISA | AI Operating System for Oncology](https://www.risalabs.ai/)**  
**Technology Stack:** React 18 + Vite + Tailwind CSS + Recharts + FastAPI (Python 3.11) + SQLAlchemy + Supabase PostgreSQL + Groq API  

---

## 1. Executive Summary & Product Vision

**SPONSORIQ** is an enterprise-grade **Sponsorship Growth Operating System** built to help college festival management teams maximize sponsorship revenue, diagnose pipeline friction, coordinate team execution, and convert commercial commitments into collected cash.

Unlike conventional static dashboards, SPONSORIQ:
1. **Governs Data Immutability:** Adapts the software to the dataset, preserving raw source files with cryptographic SHA-256 verification.
2. **Prioritizes Visual Analytics:** Organizes the primary viewport around **8 high-impact charts** (Revenue vs Target, Conversion Funnel, Revenue Composition, Top 10 Brand Opportunities, Campaign Performance, Deal Pipeline, Revenue Forecast, and Risk Matrix).
3. **Embeds Deterministic AI Intelligence:** Powers an **AI Growth Analyst & Copilot** via **Groq API** (`llama-3.3-70b-versatile`) with 14 backend tools and human-in-the-loop action approval gates.
4. **Tracks Cash Collections:** Honestly differentiates reported contractual deal value (INR 2,240,000) from actual cash receipts, providing an operational ledger for pre-event remittances.

---

## 2. Part 1 — Growth Strategy Specification (Slides 1–3)

### Slide 1: How High Can We Aim? (Quantitative Growth Model)
- **Target Segments:** D2C Consumer Tech (Mosaic Mobility, Maple Devices), Youth Grooming & FMCG (Beardo), Beverage, and EdTech seeking Tier-1 college footfall.
- **Acquisition Funnel Modeling:**
  - 180 Sourced Brands $\to$ 370 Attempts $\to$ 322 Delivered $\to$ 131 Replies (40.7% Response Rate) $\to$ 60 Qualified Brands $\to$ 58 Commercial Deals $\to$ 24 Confirmed Partnerships.
- **Financial Baseline & Targets:**
  - **Launch Plan Milestone:** 40 Qualified Brands, 20 Confirmed Partnerships.
  - **Revised Plan Target:** 55 Qualified Brands, 28 Confirmed Partnerships (Implied Target Revenue: **INR 2,613,333**).
  - **Current Performance:** 60 Qualified Brands (+5 ahead), 24 Confirmed Deals (Shortfall: **4 deals** / **INR 373,333**).
- **Base Case Target:** 28 Confirmed Deals (**INR 2,613,333**). Achieved by closing 4 deals from the 8 in-flight negotiations (50% closing rate).
- **Stretch Target:** 32 Confirmed Deals (**INR 3,050,000**). Achieved by scaling Creator Network Referrals (SC05) and converting warm alumni introductions.

---

### Slide 2: Where Will We Place Our Bets? (5 Strategic Initiatives & Tradeoffs)

| Rank | Strategic Bet | Concept & Mechanism | Incremental Contribution | Resources & Timeline | Test Method & Leading KPI |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **#1** | **Executive Warm Closing Blitz** | Senior leadership (Riya Kapoor) intervenes on 8 in-flight negotiating deals with custom deliverable bundles. | **+4 Deals / +INR 380,000** | 1 Senior FTE, Days 1–5 | Proposal-to-close velocity; Meeting-to-sign rate ($\ge 50\%$). |
| **#2** | **Creator Network Referral Engine (SC05)** | Leverage festival student influencers and creator partners to refer high-growth D2C consumer brands. | **+2 Deals / +INR 180,000** | Creator coordinator, Days 2–8 | Inbound partner referral count; Response rate ($\ge 60\%$). |
| **#3** | **Experiential Footfall Co-Branding** | Offer experiential title zones (e.g. EV Test Drive Zone for Mosaic, Grooming Lounge for Beardo) with footfall guarantees. | **+15% Ticket Size Lift (+INR 240,000)** | Festival production lead, Days 3–7 | Average deal ticket size expansion from INR 93k to INR 110k. |
| **#4** | **Past Conversation Revival (SC06)** | Automated 3-step re-engagement sequence to dormant brands with updated headline artist announcements. | **+1 Deal / +INR 90,000** | Email automation, Days 1–4 | Re-engagement rate ($\ge 25\%$ reply rate on dormant pool). |
| **#5** | **Pre-Event Cash Invoicing Incentive** | Offer premium main-stage video placement for partners remitting 100% advance wire transfers within 5 business days. | **Accelerates 100% of Cash Collection** | Finance lead, Days 4–10 | Percentage of confirmed value collected before festival kickoff. |

#### What We Deprioritize / Reject (Explicit Tradeoffs)
1. **Cold Outbound Email Blasts (SC01):** *Deprioritized.* Cold email delivered a 52% post-response drop-off and low closing velocity. Sinking team hours into 100+ uncontacted leads with 12 days remaining creates operational drag.
2. **Generic Sponsorship Brochures:** *Rejected.* Generic rate cards fail in competitive Tier-1 festivals; replaced by tailored co-branding decks.
3. **Barter / In-Kind Deals without Cash Core:** *Restricted.* In-kind deals are capped strictly to operational necessities (e.g. sound/lighting) to preserve cash collection targets.

---

### Slide 3: How Will We Know What’s Working? (Adaptability & Risk Triggers)

- **Critical Variables:** Closing velocity of in-flight negotiations, time-to-first-response, and invoice remittance lag.
- **Leading Risk Indicators:**
  - *Stall Warning:* Deal in negotiation >14 days without touchpoint $\to$ Triggers immediate executive escalation task.
  - *Pareto Risk:* Top 5 brands account for 44.6% of confirmed revenue $\to$ Dedicated concierge owner assigned.
- **Measurable Scale / Pivot / Stop Thresholds:**
  - *Scale Trigger:* If Creator Referrals (SC05) maintains $\ge 40\%$ response rate, reallocate Kabir Shah from SC01 to SC05.
  - *Stop Trigger:* If a cold outbound sequence produces 0 replies in 72 hours, terminate the sequence and re-route accounts to warm LinkedIn outreach.
  - *Pivot Trigger:* If 3 negotiating deals drop out, invoke the **What-If Revenue Simulator** to increase lead flow multiplier to 1.5x.

---

## 3. Technology Stack & Enterprise Architecture

```
[Frontend: React 18 + Vite + Tailwind CSS + Recharts]
       │
       ▼ (REST APIs / JSON)
[Backend Gateway: FastAPI (Python 3.11)]
       │
       ├── [Deterministic Engines: KPI, Funnel, Scoring, Forecast, Simulator]
       │
       ├── [AI Copilot: Groq API (Llama 3.3 70B Versatile + 14 Tools)]
       │
       ▼
[Database: Supabase PostgreSQL (Three-Tier Layering)]
       ├── Layer 1: Immutable Raw Source (source_raw_*, read-only, SHA-256 verified)
       ├── Layer 2: Normalized Analytical Views (analytics_*, deduplicated, snapshots)
       └── Layer 3: Operational Layer (operational_tasks, operational_payments, audit_logs)
```

---

## 4. Visual Analytics Dashboard (The 8 First-Viewport Highlights)

1. **Sponsorship Revenue vs Target:** Multi-line tracking actual confirmed progression against the revised target line (INR 2.61M).
2. **Sponsorship Conversion Funnel:** 6-step acquisition flow displaying conversion rates and drop-offs.
3. **Revenue Composition:** Donut chart breaking down pipeline value by commercial stage.
4. **Top 10 High-Yield Brand Opportunities:** Horizontal bar ranking brands by explainable score (0–100) with 360° drawer click-through.
5. **Campaign Performance Comparison:** Grouped bars comparing confirmed revenue, attempts, and qualified leads.
6. **Opportunity Pipeline Distribution:** Active deals and proposed values grouped by pipeline stage.
7. **Revenue Forecast Scenarios:** Multi-line projection comparing Conservative, Base (28 deals), and Stretch (32 deals) scenarios.
8. **Sponsorship Risk Matrix:** Quadrant scatter plot isolating high-value opportunities with >14 days of inactivity.

---

## 5. Local Setup & Quickstart Guide

### Prerequisites
- Node.js v18+ (Node v24 supported)
- Python 3.10+ (Python 3.13 supported)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate  # macOS/Linux
pip install -r requirements.txt

# Run automated ingestion & reconciliation
python app/ingestion/ingest_raw.py
python app/ingestion/reconcile.py

# Start FastAPI backend server
python run.py
# Running at: http://127.0.0.1:8000 (Docs at http://127.0.0.1:8000/docs)
```

### 2. Frontend Setup
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
# Running at: http://localhost:5173
```

### 3. Run Automated Tests
```bash
python -m pytest backend/tests/ -v -s
# 10 passed: API endpoints, KPI calculations, and E2E workflow assertions
```

---

## 6. Project Documentation Index

- 📄 [ASSIGNMENT_REQUIREMENTS.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/ASSIGNMENT_REQUIREMENTS.md)
- 📄 [DATA_DICTIONARY.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/DATA_DICTIONARY.md)
- 📄 [DATA_INTEGRITY_REPORT.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/DATA_INTEGRITY_REPORT.md)
- 📄 [DATA_CLEANING_SPECIFICATION.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/DATA_CLEANING_SPECIFICATION.md)
- 📄 [ARCHITECTURE.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/ARCHITECTURE.md)
- 📄 [METRIC_DEFINITIONS.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/METRIC_DEFINITIONS.md)
- 📄 [AI_DOCUMENTATION.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/AI_DOCUMENTATION.md)
- 📄 [TEST_REPORT.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/TEST_REPORT.md)
- 📄 [PROJECT_STATUS.md](file:///c:/Users/VEDANT%20PAWAR/OneDrive/Documents/I'mbesideyou%20task%20folder/SPONSORIQ/PROJECT_STATUS.md)
