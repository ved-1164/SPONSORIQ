# SPONSORIQ — METRIC DEFINITIONS & CALCULATION SPECIFICATION
**Product:** SPONSORIQ — AI-Powered Sponsorship Growth Intelligence Platform  
**Target Event:** CampusFest 2025 (12–13 April 2025, IST / INR)  
**Verification Date:** November 2026  

---

## 1. Executive KPIs & Targets

| Metric Name | Formula / Logic | Source Fields | Unit / Format | Data Interpretation & Limitations |
| :--- | :--- | :--- | :---: | :--- |
| **Confirmed Partnerships Goal** | Target milestone from active plan | `Targets.confirmed_partnerships_goal` | Integer (Deals) | Revised Plan target is **28 deals** (Launch plan was 20). |
| **Qualified Brands Goal** | Target milestone from active plan | `Targets.qualified_brands_goal` | Integer (Brands)| Revised Plan target is **55 brands** (Launch plan was 40). |
| **Implied Revenue Target** | $\text{Confirmed Goal} \times \text{Avg Confirmed Deal Size}$ | Computed ($28 \times 93,333.33$) | INR (₹) | **INR 2,613,333.33** (~INR 26.13L). Targets sheet does not contain a raw INR goal; this is mathematically derived from average confirmed deal tickets. |
| **Confirmed Partnerships** | $\sum \text{opportunities where stage} = \text{'partner\_confirmed'}$ | Latest `Opportunity history.stage` | Integer (Deals) | **24 deals** currently confirmed. |
| **Confirmed Sponsorship Value**| $\sum \text{confirmed\_value\_inr for confirmed deals}$ | Latest `Opportunity history.confirmed_value_inr` | INR (₹) | **INR 2,240,000.00** across 24 deals. Non-zero strictly when stage is `partner_confirmed`. |
| **Average Confirmed Deal Size**| $\frac{\text{Confirmed Value}}{\text{Confirmed Partnerships Count}}$ | $2,240,000 / 24$ | INR (₹) | **INR 93,333.33** (Min: INR 35,000 | Max: INR 200,000). |
| **Partnership Target Gap** | $\max(0, \text{Goal} - \text{Actual})$ | $28 - 24$ | Integer (Deals) | **4 deals shortfall** to reach revised goal. |
| **Implied Revenue Gap** | $\max(0, \text{Implied Target} - \text{Confirmed Value})$ | $2,613,333.33 - 2,240,000$ | INR (₹) | **INR 373,333.33** (~INR 3.73L). |
| **Unweighted Pipeline Value** | $\sum \text{proposed\_value\_inr}$ | Latest `Opportunity history.proposed_value_inr` | INR (₹) | **INR 4,540,000.00** across all 58 opportunities. |
| **Weighted Pipeline Value** | $\sum (\text{proposed\_value\_inr} \times P(\text{stage}))$ | Latest snapshot $\times$ stage probability | INR (₹) | Stage probabilities: `partner_confirmed` (1.0), `negotiating` (0.7), `proposal_sent` (0.4), `contacted` (0.2), `prospecting` (0.1), `lost` (0.0). |

---

## 2. Sponsorship Acquisition Funnel Metrics

```
180 Researched Brands ──── (100% Outreach) ───> 370 Attempts
                                                    │
                                                    ▼ (99.7% Delivery)
                                                322 Delivered
                                                    │
                                                    ▼ (40.7% Response Rate)
                                                131 Responding Brands
                                                    │
                                                    ▼ (45.8% Qualification Rate)
                                                 60 Qualified Brands (Ahead of Goal: 55)
                                                    │
                                                    ▼ (96.7% Opportunity Creation)
                                                 58 Commercial Deals
                                                    │
                                                    ▼ (41.4% Conversion Rate)
                                                 24 Confirmed Partnerships (INR 2,240,000)
```

1. **Brand-to-Partner Conversion Rate:** $\frac{24}{180} = 13.3\%$
2. **Opportunity-to-Partner Conversion Rate:** $\frac{24}{58} = 41.4\%$
3. **Qualified-to-Deal Conversion Rate:** $\frac{58}{60} = 96.7\%$
4. **Outreach-to-Response Rate:** $\frac{131}{322} = 40.7\%$

---

## 3. Brand Prioritization Scoring Model (Explainable 0–100)

$$\text{Score} = \text{Qualification Points (40)} + \text{Engagement Points (30)} + \text{Deal Potential (20)} + \text{Sourcing Affinity (10)}$$

1. **Qualification Points (Max 40):**
   - `qualified`: 40 pts
   - `engaged`: 25 pts
   - `unreviewed`: 10 pts
   - `dormant`: 5 pts
   - `unqualified`: 0 pts
2. **Engagement Points (Max 30):**
   - $\min(30, (\text{Positive Replies} \times 10) + (\text{Meetings Held} \times 8) + (\text{Replies} \times 4))$
3. **Deal Potential Points (Max 20):**
   - Proposed value $\ge \text{INR } 150,000$: 20 pts
   - Proposed value $\ge \text{INR } 80,000$: 15 pts
   - Proposed value $> 0$: 10 pts
   - No opportunity: 0 pts
4. **Sourcing Affinity (Max 10):**
   - Warm Introduction / Inbound Channel: 10 pts
   - Cold Email / Outbound: 5 pts

---

## 4. Cash Collections vs. Contractual Value (Data Integrity Rule)

- **Historical Cash Collected:** **INR 0.00**  
  *Limitation:* The raw dataset records contractual confirmed values (`confirmed_value_inr`), but contains zero bank transaction logs or invoice receipts.
- **Operational Invoiced & Collected:** Tracked exclusively in the `operational_payments` table for new real-time team receipts.
