from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.raw_models import (
    RawPartnerOpportunity, RawOpportunityHistory, RawInteraction, RawBrand
)
from app.models.operational_models import OperationalOpportunityOverride, OperationalAuditLog
from app.services.kpi_service import KPIService

class OpportunityService:
    @classmethod
    def get_pipeline(cls, session: Session) -> Dict[str, Any]:
        """
        Returns full Kanban-ready deal pipeline grouped by stage.
        """
        opp_states = KPIService.get_latest_opportunity_states(session)
        opps = session.query(RawPartnerOpportunity).all()
        opp_metadata = {o.opportunity_id: o for o in opps}
        
        stages = {
            "prospecting": {"title": "Prospecting", "deals": [], "total_proposed_inr": 0.0, "total_confirmed_inr": 0.0},
            "contacted": {"title": "Contacted", "deals": [], "total_proposed_inr": 0.0, "total_confirmed_inr": 0.0},
            "proposal_sent": {"title": "Proposal Sent", "deals": [], "total_proposed_inr": 0.0, "total_confirmed_inr": 0.0},
            "negotiating": {"title": "Negotiating", "deals": [], "total_proposed_inr": 0.0, "total_confirmed_inr": 0.0},
            "partner_confirmed": {"title": "Partner Confirmed", "deals": [], "total_proposed_inr": 0.0, "total_confirmed_inr": 0.0},
            "lost": {"title": "Lost", "deals": [], "total_proposed_inr": 0.0, "total_confirmed_inr": 0.0},
            "withdrawn": {"title": "Withdrawn", "deals": [], "total_proposed_inr": 0.0, "total_confirmed_inr": 0.0}
        }

        for opp_id, state in opp_states.items():
            meta = opp_metadata.get(opp_id)
            stage_key = state["stage"]
            if stage_key not in stages:
                stage_key = "prospecting"

            deal_card = {
                "opportunity_id": opp_id,
                "opportunity_name": state["opportunity_name"],
                "brand_id": state["brand_id"],
                "brand_name": state["brand_name"],
                "primary_contact_name": meta.primary_contact_name if meta else "",
                "support_type": meta.support_type if meta else "cash",
                "stage": stage_key,
                "proposed_value_inr": state["proposed_value_inr"],
                "confirmed_value_inr": state["confirmed_value_inr"],
                "owner_name": state["owner_name"],
                "effective_at": state["effective_at"],
                "has_operational_override": state.get("has_operational_override", False)
            }

            stages[stage_key]["deals"].append(deal_card)
            stages[stage_key]["total_proposed_inr"] += state["proposed_value_inr"]
            stages[stage_key]["total_confirmed_inr"] += state["confirmed_value_inr"]

        return {
            "total_deals": len(opp_states),
            "stages": stages
        }

    @classmethod
    def update_opportunity_stage(
        cls, 
        session: Session, 
        opportunity_id: str, 
        new_stage: str, 
        updated_by: str = "MANAGER",
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Updates an opportunity stage operationally without mutating historical source rows.
        """
        valid_stages = ["prospecting", "contacted", "proposal_sent", "negotiating", "partner_confirmed", "lost", "withdrawn"]
        if new_stage not in valid_stages:
            raise ValueError(f"Invalid stage '{new_stage}'. Must be one of {valid_stages}")

        # Check if opportunity exists
        opp_states = KPIService.get_latest_opportunity_states(session)
        if opportunity_id not in opp_states:
            raise ValueError(f"Opportunity {opportunity_id} not found.")

        current = opp_states[opportunity_id]
        
        # If moving to partner_confirmed, default confirmed value to proposed value if 0
        new_confirmed = current["confirmed_value_inr"]
        if new_stage == "partner_confirmed" and new_confirmed == 0:
            new_confirmed = current["proposed_value_inr"]

        # Check existing override
        override = session.query(OperationalOpportunityOverride).filter_by(opportunity_id=opportunity_id).first()
        if override:
            override.new_stage = new_stage
            override.new_confirmed_value_inr = new_confirmed
            override.notes = notes
            override.updated_by = updated_by
            override.updated_at = datetime.utcnow()
        else:
            override = OperationalOpportunityOverride(
                opportunity_id=opportunity_id,
                new_stage=new_stage,
                new_proposed_value_inr=current["proposed_value_inr"],
                new_confirmed_value_inr=new_confirmed,
                notes=notes,
                updated_by=updated_by
            )
            session.add(override)

        # Audit log
        session.add(OperationalAuditLog(
            entity_type="opportunity",
            entity_id=opportunity_id,
            action="stage_update",
            details={
                "previous_stage": current["stage"],
                "new_stage": new_stage,
                "confirmed_value_inr": new_confirmed,
                "notes": notes
            },
            performed_by=updated_by
        ))
        session.commit()

        return {
            "status": "success",
            "opportunity_id": opportunity_id,
            "previous_stage": current["stage"],
            "new_stage": new_stage,
            "confirmed_value_inr": new_confirmed,
            "message": f"Opportunity {opportunity_id} successfully moved to {new_stage} in operational layer."
        }

    @classmethod
    def identify_stalled_deals(cls, session: Session, threshold_days: int = 14) -> List[Dict[str, Any]]:
        """
        Identifies active pipeline deals with no interaction or stage change within threshold_days.
        """
        opp_states = KPIService.get_latest_opportunity_states(session)
        interactions = session.query(RawInteraction).all()
        
        # Group latest interaction date by brand_id
        latest_interaction_by_brand = {}
        for i in interactions:
            dt = i.occurred_at
            if dt:
                if i.brand_id not in latest_interaction_by_brand or dt > latest_interaction_by_brand[i.brand_id]:
                    latest_interaction_by_brand[i.brand_id] = dt

        stalled = []
        # Fugacity event date reference: 2026-04-12
        reference_date = datetime(2025, 4, 10, 0, 0, 0)

        for opp_id, state in opp_states.items():
            # Only check active in-progress stages
            if state["stage"] in ["contacted", "proposal_sent", "negotiating"]:
                brand_id = state["brand_id"]
                last_touch = latest_interaction_by_brand.get(brand_id)
                
                days_inactive = 0
                if last_touch:
                    days_inactive = (reference_date - last_touch).days
                else:
                    days_inactive = 30 # high if no touch found

                if days_inactive >= threshold_days:
                    stalled.append({
                        "opportunity_id": opp_id,
                        "opportunity_name": state["opportunity_name"],
                        "brand_id": brand_id,
                        "brand_name": state["brand_name"],
                        "stage": state["stage"],
                        "proposed_value_inr": state["proposed_value_inr"],
                        "owner_name": state["owner_name"],
                        "days_inactive": days_inactive,
                        "risk_level": "high" if days_inactive >= 21 or state["proposed_value_inr"] >= 100000 else "medium",
                        "recommended_action": f"Re-engage {state['brand_name']} immediately with a custom value proposal or executive outreach."
                    })

        stalled.sort(key=lambda x: (x["days_inactive"], x["proposed_value_inr"]), reverse=True)
        return stalled
