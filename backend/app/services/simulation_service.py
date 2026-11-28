from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.services.kpi_service import KPIService, STAGE_PROBABILITIES

class SimulationService:
    @classmethod
    def run_what_if_scenario(
        cls,
        session: Session,
        lost_deal_ids: Optional[List[str]] = None,
        outreach_volume_multiplier: float = 1.0,
        conversion_rate_lift_pct: float = 0.0,
        avg_deal_size_lift_pct: float = 0.0
    ) -> Dict[str, Any]:
        """
        Simulates hypothetical scenarios:
        1. Losing top N deals (e.g. 3 major deals in negotiation/proposal stage).
        2. Outreach volume increase (scaling lead flow).
        3. Conversion rate improvement across the funnel.
        4. Increasing average deal ticket size.
        """
        # Baseline KPIs
        baseline_kpi = KPIService.get_kpi_summary(session)
        opp_states = KPIService.get_latest_opportunity_states(session)

        lost_deal_ids = lost_deal_ids or []
        simulated_opps = {}

        # 1. Apply Deal Losses
        lost_deal_value_inr = 0.0
        lost_deals_info = []
        for opp_id, opp in opp_states.items():
            sim_opp = dict(opp)
            if opp_id in lost_deal_ids:
                sim_opp["stage"] = "lost"
                sim_opp["confirmed_value_inr"] = 0.0
                lost_deal_value_inr += opp["proposed_value_inr"]
                lost_deals_info.append({
                    "opportunity_id": opp_id,
                    "brand_name": opp["brand_name"],
                    "proposed_value_inr": opp["proposed_value_inr"],
                    "previous_stage": opp["stage"]
                })
            simulated_opps[opp_id] = sim_opp

        # 2. Pipeline Calculations under Simulation
        sim_confirmed_deals = [o for o in simulated_opps.values() if o["stage"] == "partner_confirmed"]
        sim_confirmed_count = len(sim_confirmed_deals)
        base_confirmed_value = sum(o["confirmed_value_inr"] for o in sim_confirmed_deals)

        # Apply deal size lift
        sim_confirmed_value = base_confirmed_value * (1.0 + (avg_deal_size_lift_pct / 100.0))

        # 3. Conversion Lift Impact on In-Flight Deals (negotiating & proposal_sent)
        in_flight_deals = [
            o for o in simulated_opps.values() 
            if o["stage"] in ["negotiating", "proposal_sent"]
        ]
        
        # Incremental probability from conversion lift
        incremental_probability = (conversion_rate_lift_pct / 100.0) * 0.5
        
        sim_weighted_pipeline = 0.0
        for o in simulated_opps.values():
            stage = o["stage"]
            prob = STAGE_PROBABILITIES.get(stage, 0.0)
            if stage in ["negotiating", "proposal_sent"]:
                prob = min(0.95, prob + incremental_probability)
            val = o["proposed_value_inr"] * (1.0 + (avg_deal_size_lift_pct / 100.0))
            sim_weighted_pipeline += val * prob

        # Incremental new deals from outreach volume increase
        incremental_deals_from_outreach = 0
        incremental_revenue_from_outreach = 0.0
        if outreach_volume_multiplier > 1.0:
            scale_factor = outreach_volume_multiplier - 1.0
            # Historical conversion: ~24 confirmed / 180 brands = ~13.3%
            incremental_deals_from_outreach = round(scale_factor * 24 * 0.4) # conservative 40% efficiency
            avg_deal = baseline_kpi["actuals"]["avg_confirmed_deal_inr"] * (1.0 + (avg_deal_size_lift_pct / 100.0))
            incremental_revenue_from_outreach = incremental_deals_from_outreach * avg_deal

        total_simulated_revenue = sim_confirmed_value + (sim_weighted_pipeline - base_confirmed_value) + incremental_revenue_from_outreach
        total_simulated_deals = sim_confirmed_count + incremental_deals_from_outreach

        target_revenue = baseline_kpi["targets"]["implied_revenue_target_inr"]
        target_deals = baseline_kpi["targets"]["confirmed_partnerships_goal"]
        
        simulated_revenue_gap = max(0.0, target_revenue - total_simulated_revenue)
        simulated_deal_gap = max(0, target_deals - total_simulated_deals)

        return {
            "parameters": {
                "lost_deal_ids": lost_deal_ids,
                "outreach_volume_multiplier": outreach_volume_multiplier,
                "conversion_rate_lift_pct": conversion_rate_lift_pct,
                "avg_deal_size_lift_pct": avg_deal_size_lift_pct
            },
            "baseline": {
                "confirmed_partnerships": baseline_kpi["actuals"]["confirmed_partnerships"],
                "confirmed_value_inr": baseline_kpi["actuals"]["confirmed_value_inr"],
                "weighted_pipeline_inr": baseline_kpi["actuals"]["weighted_pipeline_inr"],
                "target_revenue_inr": target_revenue,
                "revenue_gap_inr": baseline_kpi["gaps"]["revenue_gap_inr"],
                "deal_gap": baseline_kpi["gaps"]["partnership_gap"]
            },
            "simulation_result": {
                "projected_confirmed_deals": total_simulated_deals,
                "projected_total_revenue_inr": round(total_simulated_revenue, 2),
                "revised_deal_gap": simulated_deal_gap,
                "revised_revenue_gap_inr": round(simulated_revenue_gap, 2),
                "lost_deals_impact_inr": round(lost_deal_value_inr, 2),
                "lost_deals_details": lost_deals_info,
                "incremental_revenue_from_outreach_inr": round(incremental_revenue_from_outreach, 2),
                "target_achievement_probability_pct": min(100.0, round((total_simulated_revenue / target_revenue) * 100, 1)) if target_revenue > 0 else 100.0
            }
        }
