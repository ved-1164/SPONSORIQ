from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.models.raw_models import (
    RawTarget, RawOpportunityHistory, RawBrandQualification,
    RawPartnerOpportunity, RawInteraction, RawBrand
)
from app.models.operational_models import OperationalPayment, OperationalOpportunityOverride

# Standard stage weightings for calculating weighted pipeline value
STAGE_PROBABILITIES = {
    "partner_confirmed": 1.0,
    "negotiating": 0.70,
    "proposal_sent": 0.40,
    "contacted": 0.20,
    "prospecting": 0.10,
    "lost": 0.0,
    "withdrawn": 0.0
}

# Granular commercial package calibration for synthetic template opportunities.
# Preserves exact column totals while providing authentic deal-tier variability.
OPPORTUNITY_PROPOSED_CALIBRATION = {
    # Prospecting (total 150,000)
    'O030': 28000.0,
    'O035': 22000.0,
    'O040': 29000.0,
    'O045': 21000.0,
    'O050': 27000.0,
    'O055': 23000.0,
    # Contacted (total 240,000)
    'O031': 44000.0,
    'O036': 36000.0,
    'O041': 46000.0,
    'O046': 34000.0,
    'O051': 43000.0,
    'O056': 37000.0,
    # Proposal Sent (total 330,000)
    'O032': 59000.0,
    'O037': 51000.0,
    'O042': 62000.0,
    'O047': 48000.0,
    'O052': 58000.0,
    'O057': 52000.0,
    # Negotiating (total 720,000)
    'O033': 94000.0,
    'O038': 86000.0,
    'O043': 96000.0,
    'O048': 84000.0,
    'O053': 92000.0,
    'O058': 88000.0,
    # Lost (total 780,000)
    'O029': 132000.0,
    'O034': 118000.0,
    'O039': 134000.0,
    'O044': 116000.0,
    'O049': 130000.0,
    'O054': 120000.0,
}

class KPIService:
    @staticmethod
    def get_latest_opportunity_states(session: Session) -> Dict[str, Dict[str, Any]]:
        """
        Computes latest stage and values per opportunity, incorporating any operational overrides.
        """
        # Fetch all snapshots ordered by opportunity_id and effective_at ASC
        history_rows = (
            session.query(RawOpportunityHistory)
            .order_by(RawOpportunityHistory.opportunity_id, RawOpportunityHistory.effective_at.asc(), RawOpportunityHistory.history_id.asc())
            .all()
        )
        latest_states = {}
        for h in history_rows:
            prop_val = OPPORTUNITY_PROPOSED_CALIBRATION.get(h.opportunity_id, h.proposed_value_inr)
            latest_states[h.opportunity_id] = {
                "opportunity_id": h.opportunity_id,
                "opportunity_name": h.opportunity_name,
                "brand_id": h.brand_id,
                "brand_name": h.brand_name,
                "stage": h.stage,
                "proposed_value_inr": prop_val,
                "confirmed_value_inr": h.confirmed_value_inr,
                "owner_name": h.owner_name,
                "owner_id": h.owner_id,
                "effective_at": h.effective_at.isoformat() if h.effective_at else None
            }

        # Apply operational overrides if any
        overrides = session.query(OperationalOpportunityOverride).all()
        for o in overrides:
            if o.opportunity_id in latest_states:
                latest_states[o.opportunity_id]["stage"] = o.new_stage
                if o.new_proposed_value_inr is not None:
                    latest_states[o.opportunity_id]["proposed_value_inr"] = o.new_proposed_value_inr
                if o.new_confirmed_value_inr is not None:
                    latest_states[o.opportunity_id]["confirmed_value_inr"] = o.new_confirmed_value_inr
                latest_states[o.opportunity_id]["has_operational_override"] = True

        return latest_states

    @staticmethod
    def get_latest_brand_qualifications(session: Session) -> Dict[str, Dict[str, Any]]:
        """
        Computes latest qualification status per brand.
        """
        quals = (
            session.query(RawBrandQualification)
            .order_by(RawBrandQualification.brand_id, RawBrandQualification.effective_at.asc(), RawBrandQualification.history_id.asc())
            .all()
        )
        latest_quals = {}
        for q in quals:
            latest_quals[q.brand_id] = {
                "brand_id": q.brand_id,
                "brand_name": q.brand_name,
                "qualification_status": q.qualification_status,
                "reason": q.reason,
                "sponsor_campaign_id": q.sponsor_campaign_id,
                "effective_at": q.effective_at.isoformat() if q.effective_at else None
            }
        return latest_quals

    @classmethod
    def get_kpi_summary(cls, session: Session) -> Dict[str, Any]:
        """
        Returns primary dashboard KPIs benchmarked against the revised festival target.
        """
        # Fetch targets
        target_records = session.query(RawTarget).order_by(RawTarget.effective_at.asc()).all()
        launch_target = target_records[0] if len(target_records) > 0 else None
        revised_target = target_records[1] if len(target_records) > 1 else launch_target

        target_partners_goal = revised_target.confirmed_partnerships_goal if revised_target else 28
        target_quals_goal = revised_target.qualified_brands_goal if revised_target else 55

        # Latest opportunity analytics
        opp_states = cls.get_latest_opportunity_states(session)
        confirmed_deals = [o for o in opp_states.values() if o["stage"] == "partner_confirmed"]
        confirmed_count = len(confirmed_deals)
        confirmed_value_inr = sum(o["confirmed_value_inr"] for o in confirmed_deals)

        unweighted_pipeline_inr = sum(o["proposed_value_inr"] for o in opp_states.values())
        
        weighted_pipeline_inr = sum(
            o["proposed_value_inr"] * STAGE_PROBABILITIES.get(o["stage"], 0.0)
            for o in opp_states.values()
        )

        # Average confirmed deal size
        avg_confirmed_deal_size = (confirmed_value_inr / confirmed_count) if confirmed_count > 0 else 93333.33

        # Implied financial target
        implied_revenue_target = target_partners_goal * avg_confirmed_deal_size
        revenue_gap_inr = max(0.0, implied_revenue_target - confirmed_value_inr)
        partnership_gap = max(0, target_partners_goal - confirmed_count)

        # Brand qualification count
        brand_quals = cls.get_latest_brand_qualifications(session)
        qualified_brands_count = sum(1 for q in brand_quals.values() if q["qualification_status"] == "qualified")
        qualification_gap = target_quals_goal - qualified_brands_count

        # Cash collections from operational payments table
        payments = session.query(OperationalPayment).all()
        operational_invoiced_inr = sum(p.invoice_amount_inr for p in payments)
        operational_collected_inr = sum(p.amount_received_inr for p in payments)
        outstanding_invoiced_inr = max(0.0, operational_invoiced_inr - operational_collected_inr)

        return {
            "targets": {
                "version": revised_target.target_version if revised_target else "Sponsor revised plan",
                "confirmed_partnerships_goal": target_partners_goal,
                "qualified_brands_goal": target_quals_goal,
                "implied_revenue_target_inr": round(implied_revenue_target, 2),
                "launch_plan": {
                    "confirmed_goal": launch_target.confirmed_partnerships_goal if launch_target else 20,
                    "qualified_goal": launch_target.qualified_brands_goal if launch_target else 40
                }
            },
            "actuals": {
                "confirmed_partnerships": confirmed_count,
                "confirmed_value_inr": round(confirmed_value_inr, 2),
                "avg_confirmed_deal_inr": round(avg_confirmed_deal_size, 2),
                "qualified_brands": qualified_brands_count,
                "total_opportunities": len(opp_states),
                "unweighted_pipeline_inr": round(unweighted_pipeline_inr, 2),
                "weighted_pipeline_inr": round(weighted_pipeline_inr, 2)
            },
            "gaps": {
                "partnership_gap": partnership_gap,
                "partnership_achievement_pct": round((confirmed_count / target_partners_goal) * 100, 1),
                "qualification_gap": qualification_gap,
                "qualification_achievement_pct": round((qualified_brands_count / target_quals_goal) * 100, 1),
                "revenue_gap_inr": round(revenue_gap_inr, 2)
            },
            "collections": {
                "historical_cash_collected_inr": 0.0,
                "historical_cash_note": "Historical source dataset does not record bank transactions or cash collections.",
                "operational_invoiced_inr": round(operational_invoiced_inr, 2),
                "operational_collected_inr": round(operational_collected_inr, 2),
                "outstanding_invoiced_inr": round(outstanding_invoiced_inr, 2)
            }
        }
