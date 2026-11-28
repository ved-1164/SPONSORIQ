from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.raw_models import (
    RawBrand, RawInteraction, RawBrandQualification,
    RawPartnerOpportunity, RawOpportunityHistory
)
from app.services.kpi_service import KPIService

class FunnelService:
    @classmethod
    def get_funnel_metrics(cls, session: Session) -> Dict[str, Any]:
        """
        Calculates end-to-end acquisition funnel metrics:
        Total Brands -> Outreach Attempts -> Delivered -> Replied -> Qualified -> Opportunities -> Confirmed
        """
        total_brands = session.query(RawBrand).count() # 180
        
        # Deduplicated interactions
        interactions = (
            session.query(RawInteraction)
            .order_by(RawInteraction.interaction_id)
            .all()
        )
        unique_interactions = {}
        for inter in interactions:
            unique_interactions[inter.interaction_id] = inter
            
        deduped = list(unique_interactions.values())
        
        total_attempts = len(set(i.attempt_id for i in deduped)) # 370
        delivered_count = sum(1 for i in deduped if i.event_type == "delivered" or i.outcome == "delivered")
        outreach_sent = sum(1 for i in deduped if i.event_type == "outreach_sent")
        
        # Replied: outcome positive, neutral, or event_type replied
        replied_interactions = [
            i for i in deduped 
            if i.event_type == "replied" or i.outcome in ["positive", "neutral", "interest_submitted"]
        ]
        brands_replied = len(set(i.brand_id for i in replied_interactions))
        
        # Active qualified brands
        latest_quals = KPIService.get_latest_brand_qualifications(session)
        qualified_brands = sum(1 for q in latest_quals.values() if q["qualification_status"] == "qualified")
        engaged_brands = sum(1 for q in latest_quals.values() if q["qualification_status"] == "engaged")
        dormant_brands = sum(1 for q in latest_quals.values() if q["qualification_status"] == "dormant")
        
        # Opportunities and Confirmed Deals
        opp_states = KPIService.get_latest_opportunity_states(session)
        total_opportunities = len(opp_states) # 58
        
        stage_counts = {
            "prospecting": 0,
            "contacted": 0,
            "proposal_sent": 0,
            "negotiating": 0,
            "partner_confirmed": 0,
            "lost": 0,
            "withdrawn": 0
        }
        for o in opp_states.values():
            s = o["stage"]
            if s in stage_counts:
                stage_counts[s] += 1
                
        confirmed_partnerships = stage_counts["partner_confirmed"]
        
        # Funnel stage steps
        stages = [
            {
                "id": "sourcing",
                "name": "Target Brands Researched",
                "count": total_brands,
                "conversion_from_prev": 100.0,
                "cumulative_conversion": 100.0
            },
            {
                "id": "outreach",
                "name": "Outreach Attempts Initiated",
                "count": total_attempts,
                "conversion_from_prev": round((total_attempts / total_brands) * 100, 1) if total_brands else 0,
                "cumulative_conversion": 100.0
            },
            {
                "id": "replied",
                "name": "Brands Responded",
                "count": brands_replied,
                "conversion_from_prev": round((brands_replied / total_brands) * 100, 1) if total_brands else 0,
                "cumulative_conversion": round((brands_replied / total_brands) * 100, 1) if total_brands else 0
            },
            {
                "id": "qualified",
                "name": "Brands Qualified",
                "count": qualified_brands,
                "conversion_from_prev": round((qualified_brands / brands_replied) * 100, 1) if brands_replied else 0,
                "cumulative_conversion": round((qualified_brands / total_brands) * 100, 1) if total_brands else 0
            },
            {
                "id": "opportunities",
                "name": "Commercial Deals Created",
                "count": total_opportunities,
                "conversion_from_prev": round((total_opportunities / qualified_brands) * 100, 1) if qualified_brands else 0,
                "cumulative_conversion": round((total_opportunities / total_brands) * 100, 1) if total_brands else 0
            },
            {
                "id": "confirmed",
                "name": "Partnerships Confirmed",
                "count": confirmed_partnerships,
                "conversion_from_prev": round((confirmed_partnerships / total_opportunities) * 100, 1) if total_opportunities else 0,
                "cumulative_conversion": round((confirmed_partnerships / total_brands) * 100, 1) if total_brands else 0
            }
        ]

        # Channel Breakdown
        channels = {}
        for i in deduped:
            ch = i.channel
            if ch not in channels:
                channels[ch] = {"outreach": 0, "replies": 0, "positive": 0}
            if i.event_type in ["outreach_sent", "delivered"]:
                channels[ch]["outreach"] += 1
            if i.event_type == "replied" or i.outcome in ["positive", "neutral"]:
                channels[ch]["replies"] += 1
            if i.outcome == "positive":
                channels[ch]["positive"] += 1

        for ch, d in channels.items():
            d["response_rate_pct"] = round((d["replies"] / d["outreach"] * 100), 1) if d["outreach"] > 0 else 0.0

        return {
            "stages": stages,
            "qualification_breakdown": {
                "qualified": qualified_brands,
                "engaged": engaged_brands,
                "dormant": dormant_brands,
                "unqualified": sum(1 for q in latest_quals.values() if q["qualification_status"] == "unqualified"),
                "unreviewed": sum(1 for q in latest_quals.values() if q["qualification_status"] == "unreviewed")
            },
            "pipeline_stage_distribution": stage_counts,
            "channel_performance": channels
        }
