# SPONSORIQ — AI AGENT & GROQ API ARCHITECTURE DOCUMENTATION
**Module:** SPONSORIQ AI Growth Analyst & Copilot  
**Provider:** Groq API (Mandatory & Exclusive LLM Engine)  
**Supported Models:** `llama-3.3-70b-versatile` (Default), `mixtral-8x7b-32768`  
**Configuration Variable:** `GROQ_API_KEY`, `GROQ_MODEL`  

---

## 1. Agent Architecture & Multi-Step Execution Flow

The SPONSORIQ AI Copilot implements a multi-step tool-calling agent:

```mermaid
sequenceDiagram
    participant User as Festival Sponsorship Manager
    participant UI as SPONSORIQ Copilot Interface
    participant Fast as FastAPI Backend
    participant Groq as Groq API (Llama 3.3 70B)
    participant Engine as Deterministic Python/SQL Engine

    User->>UI: "Why are we behind our sponsorship target?"
    UI->>Fast: POST /api/agent/chat (Message + Context)
    Fast->>Groq: Chat Completions (Messages + 14 Tool Declarations)
    Groq-->>Fast: Tool Call Request: get_dashboard_metrics()
    Fast->>Engine: KPIService.get_kpi_summary()
    Engine-->>Fast: {"confirmed_partnerships": 24, "target": 28, "gap": 4}
    Fast->>Groq: Tool Result Message (JSON)
    Groq-->>Fast: Tool Call Request: identify_stalled_deals(threshold_days=14)
    Fast->>Engine: OpportunityService.identify_stalled_deals()
    Engine-->>Fast: 20 Stalled Deals in Negotiating/Proposal
    Fast->>Groq: Tool Result Message (JSON)
    Groq-->>Fast: Grounded Strategic Diagnosis with Entity IDs
    Fast-->>UI: Response with Metrics, Tool Traces & Action Proposals
    UI-->>User: Visual Render with Action Approval Cards
```

---

## 2. Complete Tool Calling Registry (14 Tools)

| Tool Name | Scope | Backend Service | Parameters | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `get_dashboard_metrics` | Metrics | `KPIService.get_kpi_summary()` | None | Fetch target vs confirmed partnerships, pipeline values, and gap. |
| `analyze_conversion_funnel` | Funnel | `FunnelService.get_funnel_metrics()` | None | Sourcing, outreach, response, qualification, deal conversions. |
| `rank_brands` | Scoring | `BrandScoringService.get_scored_brands()` | `limit`, `industry`, `min_score` | Ranked brands with explainable 0–100 factor breakdown. |
| `get_brand_details` | 360 View | `BrandScoringService.get_brand_profile()` | `brand_id` | Full contacts, history, and active commercial deals. |
| `get_campaign_performance` | Acquisition | `CampaignService.get_campaign_metrics()` | None | Conversion rates, deals created, confirmed revenue for SC01-SC06. |
| `compare_campaigns` | Benchmark | `CampaignService.compare_campaigns()` | None | Cross-channel comparison matrix and top yielders. |
| `identify_stalled_deals` | Pipeline Risk | `OpportunityService.identify_stalled_deals()` | `threshold_days` | Detects in-flight deals inactive for 14+ days. |
| `get_payment_status` | Finance | `PaymentService.get_collection_overview()` | None | Invoiced vs collected cash, unbilled confirmed value. |
| `run_what_if_scenario` | Simulation | `SimulationService.run_what_if_scenario()` | `lost_deal_ids`, `outreach_multiplier`, `conversion_lift` | Computes simulated revenue, deal gap, and achievement probability. |
| `propose_task_creation` | Human Action | `TaskService.create_proposal()` | `title`, `brand_id`, `assigned_to`, `due_date`, `priority`, `reason` | Emits structured action proposal for human-in-the-loop approval. |

---

## 3. Human-in-the-Loop Write Gate & Safety Architecture

The AI Agent **never** mutates database state directly:
1. When proposing an operational action (e.g., assigning a task or advancing an opportunity stage), the agent emits a structured `ActionApprovalCard`.
2. The user inspects the proposed action, target brand ID, assigned owner, and data justification in the UI.
3. Only upon the user clicking `[Approve & Execute Task]` does the frontend dispatch an authorized write request to `/api/agent/approve-action`.
4. The operational layer executes the change, updates the dashboard telemetry, and records the action in `operational_audit_logs`.

---

## 4. Hallucination Resistance & Reliability Standards

1. **Zero Arithmetic Inferences:** Groq is instructed to never compute sums or averages in prompt text. All numbers originate from backend JSON responses.
2. **Honest Handling of Missing Data:**
   - When asked: *"How much cash has been collected from Beardo historically?"*  
     The agent responds: *"The historical source dataset contains contractual confirmed values (INR 150,000 for Beardo) but records zero historical cash receipts. Actual collections are tracked strictly in the operational payment ledger."*
3. **Graceful Degradation:** If the `GROQ_API_KEY` is not provided or API quota is exceeded, the deterministic analytics dashboard, Kanban board, brand scoring, and What-If simulator continue functioning with 100% capacity.
