# SPONSORIQ — SYSTEM ARCHITECTURE SPECIFICATION
**Product:** SPONSORIQ — AI-Powered Sponsorship Growth Intelligence Platform  
**Competition:** RISA Growth APM Assignment | Challenge B: Sponsorship Growth  
**Design Reference:** Inspired by **RISA Labs** AI Operating System (`risalabs.ai`)  
**Deployment Targets:** Frontend: Vercel | Backend: Render / Railway | Database: Supabase PostgreSQL | LLM: Groq API  

---

## 1. High-Level Architecture Overview

SPONSORIQ is built as an enterprise-grade Sponsorship Growth Operating System with a strict separation between **immutable historical data**, **deterministic analytical intelligence**, **operational task execution**, and **human-in-the-loop AI assistance**.

```mermaid
flowchart TD
    subgraph UI ["Frontend: React 18 + TypeScript + Vite (RISA Labs OS Aesthetic)"]
        Nav["Sidebar Navigation (Command Center, Brands, Pipeline, AI Analyst, etc.)"]
        CC["Growth Command Center (KPIs, Telemetry, Funnels)"]
        Kanban["Deal Pipeline Kanban (Drag-and-Drop)"]
        BrandView["Brand Intelligence & Explainable Scoring"]
        Simulator["What-If Revenue Simulator"]
        ChatUI["Groq AI Copilot (Approval Cards & Memory)"]
        PaymentsUI["Payment & Collection Tracker"]
    end

    subgraph API ["Backend: FastAPI (Python 3.11)"]
        Router["API Gateway / Routers"]
        AuthMiddleware["Security & Context Handler"]
        
        subgraph Services ["Deterministic Business Logic"]
            KPISvc["KPI & Target Engine"]
            FunnelSvc["Funnel & Conversion Engine"]
            ScoringSvc["Brand Prioritization Engine"]
            SimSvc["Scenario Simulation Engine"]
            ExecSvc["Task & Collection Engine"]
        end
        
        subgraph Agent ["Groq AI Growth Analyst"]
            GroqSDK["Groq Python SDK (Llama 3.3 70B Versatile)"]
            ToolRegistry["14 Controlled Tool Call Handlers"]
            ApprovalFlow["Write Action Approval Gate"]
        end
    end

    subgraph DB ["Database: Supabase PostgreSQL (Three-Tier Layering)"]
        subgraph RawLayer ["1. Immutable Source Layer (read-only)"]
            RawBrands["source_raw_brands"]
            RawContacts["source_raw_contacts"]
            RawCampaigns["source_raw_campaigns"]
            RawInteractions["source_raw_interactions"]
            RawQuals["source_raw_brand_qualifications"]
            RawOpps["source_raw_partner_opportunities"]
            RawOppHist["source_raw_opportunity_history"]
            RawActivations["source_raw_sponsor_activations"]
        end
        
        subgraph AnalyticsLayer ["2. Processed Analytical Layer"]
            Views["Deduped Snapshots & Materialized Metrics"]
            Scores["Brand Priority Scoring Cache"]
            FunnelStats["Campaign & Conversion Aggregates"]
        end
        
        subgraph OperationalLayer ["3. Operational Execution Layer (read/write)"]
            Tasks["operational_tasks"]
            Notes["operational_notes"]
            DealOverrides["operational_opportunity_stages"]
            Payments["operational_payments & invoices"]
            Audit["operational_audit_log"]
            AIConv["ai_conversations & messages"]
        end
    end

    UI <--> Router
    Router --> Services
    Router <--> Agent
    Agent <--> ToolRegistry
    ToolRegistry <--> Services
    Services --> DB
    ApprovalFlow --> OperationalLayer
```

---

## 2. RISA Labs UI/UX Design System Specification

In accordance with the prompt guidance referencing **RISA Labs** (`https://risalabs.ai/`), SPONSORIQ adopts a modern, clinical, high-density AI Operating System aesthetic:

### 2.1 Color Tokens & Visual Hierarchy
- **Deep Obsidian / Midnight Base:**
  - Background Base: `#080C14` (ultra-dark obsidian)
  - Card / Panel Surface: `#0F172A` (deep slate navy) with subtle border `#1E293B`
  - High-Elevation Surface: `#1E293B` with border `#334155`
- **Luminous Telemetry Accents:**
  - **Electric Emerald (Primary Health / Success):** `#10B981` (glow: `rgba(16, 185, 129, 0.15)`)
  - **Cyan / Teal (Active Intelligence / AI Agent):** `#06B6D4` / `#14B8A6`
  - **Electric Indigo / Violet (Strategic Bets / Pipeline):** `#6366F1` / `#8B5CF6`
  - **Amber / Gold (Warning / Stalled Deals):** `#F59E0B`
  - **Rose / Coral (Critical Risk / Target Gap):** `#F43F5E`
- **Typography:**
  - Headings & Interface: *Inter* / *Plus Jakarta Sans* (tight tracking `-0.02em`, crisp weights 500/600/700)
  - Data Values, IDs, Currency & Telemetry: *JetBrains Mono* / *Geist Mono* (e.g. `INR 2,240,000`, `SI00950`, `O001`)

### 2.2 Component Standards
- **High-Density Telemetry Cards:** Micro-sparklines, change badges (`+12.4%`), target benchmark indicators, and contextual metadata pills.
- **Agent Action Approval Cards:** When the Groq AI proposes an operational action (e.g., assigning a task or updating a deal stage), it renders an interactive card showing:
  - *Proposed Action*, *Target Entity ID*, *Priority*, *Reasoning & Data Citation*, with two explicit buttons: `[Approve & Execute]` and `[Reject]`.
- **Kanban Deal Pipeline:** Horizontal drag-and-drop board with stage metrics (deal volume, aggregate INR value), owner avatars, and health status indicators.
- **Glassmorphic Filter Drawer:** Instant faceted search across 180 brands, 6 campaigns, and 4 owners.

---

## 3. Database Schema Proposal (PostgreSQL / Supabase)

### 3.1 Layer 1: Immutable Raw Source Tables
```sql
-- Read-only tables replicating raw Excel worksheets exactly
CREATE TABLE source_raw_brands (
    raw_id SERIAL PRIMARY KEY,
    brand_name TEXT NOT NULL,
    industry TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    brand_id TEXT NOT NULL,
    owner_id TEXT NOT NULL
);

CREATE TABLE source_raw_contacts (
    raw_id SERIAL PRIMARY KEY,
    contact_name TEXT NOT NULL,
    job_title TEXT NOT NULL,
    brand_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    contact_id TEXT NOT NULL,
    brand_id TEXT NOT NULL
);

CREATE TABLE source_raw_campaigns (
    raw_id SERIAL PRIMARY KEY,
    campaign_name TEXT NOT NULL,
    channel TEXT NOT NULL,
    objective TEXT NOT NULL,
    audience TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    planned_start_at TIMESTAMPTZ NOT NULL,
    planned_end_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    sponsor_campaign_id TEXT NOT NULL,
    owner_id TEXT NOT NULL
);

CREATE TABLE source_raw_interactions (
    raw_id SERIAL PRIMARY KEY,
    brand_name TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    campaign_name TEXT NOT NULL,
    channel TEXT NOT NULL,
    event_type TEXT NOT NULL,
    outcome TEXT NOT NULL,
    summary TEXT,
    occurred_at TIMESTAMPTZ NOT NULL,
    interaction_id TEXT NOT NULL,
    attempt_id TEXT NOT NULL,
    origin_interaction_id TEXT,
    brand_id TEXT NOT NULL,
    contact_id TEXT NOT NULL,
    sponsor_campaign_id TEXT NOT NULL,
    owner_id TEXT NOT NULL
);

CREATE TABLE source_raw_brand_qualifications (
    raw_id SERIAL PRIMARY KEY,
    brand_name TEXT NOT NULL,
    qualification_status TEXT NOT NULL,
    reason TEXT,
    source_campaign_name TEXT,
    effective_at TIMESTAMPTZ NOT NULL,
    history_id TEXT NOT NULL,
    brand_id TEXT NOT NULL,
    sponsor_campaign_id TEXT NOT NULL
);

CREATE TABLE source_raw_partner_opportunities (
    raw_id SERIAL PRIMARY KEY,
    opportunity_name TEXT NOT NULL,
    brand_name TEXT NOT NULL,
    primary_contact_name TEXT NOT NULL,
    originating_campaign_name TEXT NOT NULL,
    support_type TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    opportunity_id TEXT NOT NULL,
    brand_id TEXT NOT NULL,
    primary_contact_id TEXT NOT NULL,
    sponsor_campaign_id TEXT NOT NULL
);

CREATE TABLE source_raw_opportunity_history (
    raw_id SERIAL PRIMARY KEY,
    opportunity_name TEXT NOT NULL,
    brand_name TEXT NOT NULL,
    stage TEXT NOT NULL,
    proposed_value_inr NUMERIC NOT NULL,
    confirmed_value_inr NUMERIC NOT NULL,
    owner_name TEXT NOT NULL,
    effective_at TIMESTAMPTZ NOT NULL,
    history_id TEXT NOT NULL,
    opportunity_id TEXT NOT NULL,
    brand_id TEXT NOT NULL,
    owner_id TEXT NOT NULL
);

CREATE TABLE source_raw_sponsor_activations (
    raw_id SERIAL PRIMARY KEY,
    brand_name TEXT NOT NULL,
    opportunity_name TEXT NOT NULL,
    attendee_campaign_name TEXT NOT NULL,
    activation_note TEXT,
    linked_at TIMESTAMPTZ NOT NULL,
    activation_id TEXT NOT NULL,
    brand_id TEXT NOT NULL,
    opportunity_id TEXT NOT NULL,
    attendee_campaign_id TEXT NOT NULL
);

CREATE TABLE source_raw_targets (
    raw_id SERIAL PRIMARY KEY,
    effective_at TIMESTAMPTZ NOT NULL,
    qualified_brands_goal INT NOT NULL,
    confirmed_partnerships_goal INT NOT NULL,
    target_version TEXT NOT NULL
);
```

### 3.2 Layer 2: Processed Analytical Views & Normalized Tables
```sql
-- Materialized view: Deduplicated unique interactions
CREATE VIEW analytics_interactions_deduped AS
SELECT DISTINCT ON (interaction_id) *
FROM source_raw_interactions
ORDER BY interaction_id, raw_id ASC;

-- Materialized view: Latest qualification per brand
CREATE VIEW analytics_brands_latest_qualification AS
SELECT DISTINCT ON (brand_id)
    brand_id, brand_name, qualification_status, reason, effective_at, history_id
FROM source_raw_brand_qualifications
ORDER BY brand_id, effective_at DESC, history_id DESC;

-- Materialized view: Latest stage and value per opportunity
CREATE VIEW analytics_opportunities_latest_state AS
SELECT DISTINCT ON (opportunity_id)
    opportunity_id, opportunity_name, brand_id, brand_name, stage,
    proposed_value_inr, confirmed_value_inr, owner_name, owner_id, effective_at, history_id
FROM source_raw_opportunity_history
ORDER BY opportunity_id, effective_at DESC, history_id DESC;
```

### 3.3 Layer 3: Operational Execution Tables
```sql
-- Operational tasks created by team or via approved AI suggestions
CREATE TABLE operational_tasks (
    task_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    brand_id TEXT REFERENCES source_raw_brands(brand_id),
    opportunity_id TEXT,
    sponsor_campaign_id TEXT,
    assigned_to TEXT NOT NULL,
    due_date DATE NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked', 'cancelled')),
    created_by TEXT NOT NULL, -- e.g. 'AI_AGENT_APPROVED' or 'MANAGER'
    ai_recommendation_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Operational comments and interaction notes
CREATE TABLE operational_notes (
    note_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id TEXT NOT NULL,
    opportunity_id TEXT,
    author_name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Operational stage updates (overrides active stage without mutating historical logs)
CREATE TABLE operational_opportunity_stages (
    override_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_id TEXT NOT NULL,
    new_stage TEXT NOT NULL,
    notes TEXT,
    updated_by TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Operational payments & collection tracking
CREATE TABLE operational_payments (
    payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_id TEXT NOT NULL,
    brand_id TEXT NOT NULL,
    invoice_number TEXT,
    invoice_amount_inr NUMERIC NOT NULL,
    amount_received_inr NUMERIC NOT NULL DEFAULT 0,
    payment_status TEXT NOT NULL CHECK (payment_status IN ('invoiced', 'partially_paid', 'fully_paid', 'overdue')),
    payment_date DATE,
    receipt_reference TEXT,
    logged_by TEXT NOT NULL,
    logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit log of all operational mutations
CREATE TABLE operational_audit_log (
    audit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    action TEXT NOT NULL,
    details JSONB,
    performed_by TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- AI Conversation sessions
CREATE TABLE ai_conversations (
    conversation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_messages (
    message_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES ai_conversations(conversation_id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
    content TEXT,
    tool_calls JSONB,
    tool_call_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Groq AI Agent Architecture & Tool-Calling Registry

The AI Growth Analyst uses **Groq API** (model: `llama-3.3-70b-versatile` or `mixtral-8x7b-32768`, configurable via `GROQ_MODEL`) with native function calling.

### 4.1 Strict Deterministic Boundaries
- **Rule 1:** Groq **never** computes sums, averages, conversion percentages, or priority formulas. It executes backend tool endpoints that return deterministic JSON data.
- **Rule 2:** Write actions cannot execute directly from LLM generation. They return a structured `proposed_action` schema that renders an approval card in the UI.

### 4.2 Complete Tool Calling Registry (14 Backend Tools)

| Tool Name | Scope | Backend Service Invoked | Input Parameters | Output Summary |
| :--- | :--- | :--- | :--- | :--- |
| `get_dashboard_metrics` | Dashboard | `KPIService.get_kpi_summary()` | `target_version` | Current vs target goals, pipeline values, confirmed amounts, gap. |
| `get_sponsorship_target` | Targets | `KPIService.get_targets()` | None | Launch and revised plan milestones. |
| `analyze_conversion_funnel` | Funnel | `FunnelService.get_funnel()` | `campaign_id`, `channel` | Brand counts across outreach, reply, qual, opp, confirmed stages. |
| `rank_brands` | Prioritization| `ScoringService.rank_brands()`| `limit`, `industry`, `min_score` | Ranked brands with explainable score factors and next action. |
| `get_brand_details` | Brand 360 | `BrandService.get_brand_profile()`| `brand_id` or `brand_name` | Complete history, contacts, interactions, opportunities. |
| `get_brand_qualification` | Qualification | `BrandService.get_qualification()`| `brand_id` | Historical audit progression of brand qualification. |
| `get_campaign_performance` | Campaigns | `CampaignService.get_metrics()`| `sponsor_campaign_id` | Conversion rates, deals created, confirmed value by campaign. |
| `compare_campaigns` | Benchmarking | `CampaignService.compare_all()`| None | Side-by-side comparison matrix across all 6 campaigns. |
| `get_opportunity_details` | Pipeline | `OpportunityService.get_details()`| `opportunity_id` | Deal value, stage progression, contacts, and blockers. |
| `identify_stalled_deals` | Risk | `OpportunityService.get_stalled()`| `inactivity_days_threshold` | Opportunities with no touchpoints in >14 days or stuck in stage. |
| `analyze_pipeline_bottlenecks`| Risk | `FunnelService.get_bottlenecks()` | None | Drop-off rates between stages and conversion lag analysis. |
| `get_payment_status` | Finance | `PaymentService.get_collections()`| `opportunity_id` (optional) | Confirmed values, invoiced amounts, operational cash receipts. |
| `forecast_revenue` | Forecasting | `ForecastService.get_scenarios()`| None | Conservative, Base, and Stretch scenario projections with math. |
| `run_what_if_scenario` | Simulation | `SimulationService.run_scenario()`| `lost_deal_ids`, `outreach_uplift_pct`, `conversion_gain_pct` | Simulated pipeline, projected confirmed deals, and revised gap. |
| `propose_task_creation` | Human Action | `TaskService.create_proposal()` | `title`, `brand_id`, `assigned_to`, `due_date`, `priority`, `reason` | Formats a structured approval card for user confirmation. |

---

## 5. Security, Reliability & Failure Resilience

1. **Groq API Resilience:**
   - Fallback timeout handler (10 seconds per turn).
   - If Groq API is unavailable or rate-limited, the entire deterministic analytics dashboard, Kanban board, brand views, and simulation tools continue operating normally.
   - User receives a clean banner: *"AI Analyst is temporarily offline; all live data views remain fully functional."*
2. **Credential Security:**
   - `GROQ_API_KEY` and Supabase service role keys reside strictly in backend `.env`.
   - Never exposed to browser or client bundle.
3. **Database Guardrails:**
   - Database user for analytical queries operates in a read-only role on `source_raw_*` tables.
   - Write transactions are restricted to `operational_*` tables.
