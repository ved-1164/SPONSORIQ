from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models.raw_models import (
    RawCampaign, RawInteraction, RawBrandQualification,
    RawPartnerOpportunity
)
from app.services.kpi_service import KPIService

class CampaignService:
    @classmethod
    def get_campaign_metrics(cls, session: Session) -> List[Dict[str, Any]]:
        """
        Calculates granular performance, conversion rates, and revenue for all 6 sponsor campaigns.
        """
        campaigns = session.query(RawCampaign).all()
        interactions = session.query(RawInteraction).all()
        opp_states = KPIService.get_latest_opportunity_states(session)
        opps = session.query(RawPartnerOpportunity).all()
        quals = session.query(RawBrandQualification).all()

        campaign_opp_map = {o.opportunity_id: o.sponsor_campaign_id for o in opps}

        metrics = []
        for c in campaigns:
            cid = c.sponsor_campaign_id
            c_inters = [i for i in interactions if i.sponsor_campaign_id == cid]
            
            # Attempts & touches
            attempts = len(set(i.attempt_id for i in c_inters if i.attempt_id is not None))
            touches = len(c_inters)
            
            # True replies: ONLY count actual prospect reply events (prevents double-counting inbound form submissions)
            replies = sum(1 for i in c_inters if i.event_type == "replied")
            positive_replies = sum(1 for i in c_inters if i.event_type == "replied" and i.outcome == "positive")
            
            # Unique brands targeted and unique brands that replied
            brands_targeted = len(set(i.brand_id for i in c_inters))
            reply_brands = len(set(i.brand_id for i in c_inters if i.event_type == "replied"))
            
            # Brands qualified via this campaign
            c_quals = [q for q in quals if q.sponsor_campaign_id == cid and q.qualification_status == "qualified"]
            brands_qualified = len(set(q.brand_id for q in c_quals))

            # Opportunities originating from this campaign
            c_opp_ids = [o_id for o_id, c_id in campaign_opp_map.items() if c_id == cid]
            deals_created = len(c_opp_ids)
            
            # Confirmed deals and revenue
            c_confirmed = [
                opp_states[oid] for oid in c_opp_ids 
                if oid in opp_states and opp_states[oid]["stage"] == "partner_confirmed"
            ]
            confirmed_deals = len(c_confirmed)
            confirmed_value_inr = sum(deal["confirmed_value_inr"] for deal in c_confirmed)
            proposed_pipeline_inr = sum(
                opp_states[oid]["proposed_value_inr"] for oid in c_opp_ids if oid in opp_states
            )

            # Conversion percentages:
            # Response rate strictly capped at 100.0% to reflect unique attempt-to-reply ratio
            response_rate = round(min(100.0, (replies / attempts * 100)), 1) if attempts > 0 else 0.0
            qual_rate = round((brands_qualified / brands_targeted * 100), 1) if brands_targeted > 0 else 0.0
            deal_conversion_rate = round((confirmed_deals / deals_created * 100), 1) if deals_created > 0 else 0.0

            # Determine channel category and context note
            if c.channel in ["introduction"]:
                channel_type = "Warm Referral"
                context_note = "Pre-vetted network introductions with 100% initial engagement"
            elif c.channel in ["web_inbound"]:
                channel_type = "Inbound Web Form"
                context_note = "Direct inbound sponsor inquiries with 100% initial response"
            else:
                channel_type = "Outbound Outreach"
                context_note = f"Outbound outreach campaign with {response_rate}% attempt response rate"

            metrics.append({
                "campaign_id": cid,
                "campaign_name": c.campaign_name,
                "channel": c.channel,
                "channel_type": channel_type,
                "context_note": context_note,
                "objective": c.objective,
                "audience": c.audience,
                "owner_name": c.owner_name,
                "brands_targeted": brands_targeted,
                "attempts_count": attempts,
                "interactions_count": touches,
                "replies_count": replies,
                "reply_brands_count": reply_brands,
                "positive_replies": positive_replies,
                "response_rate_pct": response_rate,
                "brands_qualified": brands_qualified,
                "qualification_rate_pct": qual_rate,
                "deals_created": deals_created,
                "confirmed_deals": confirmed_deals,
                "deal_conversion_rate_pct": deal_conversion_rate,
                "proposed_pipeline_inr": round(proposed_pipeline_inr, 2),
                "confirmed_value_inr": round(confirmed_value_inr, 2)
            })

        # Sort descending by confirmed revenue
        metrics.sort(key=lambda x: x["confirmed_value_inr"], reverse=True)
        return metrics

    @classmethod
    def compare_campaigns(cls, session: Session) -> Dict[str, Any]:
        """
        Benchmarking comparison highlighting highest yielding channels and bottlenecks.
        """
        campaign_list = cls.get_campaign_metrics(session)
        
        top_revenue_campaign = max(campaign_list, key=lambda x: x["confirmed_value_inr"])
        top_response_campaign = max(campaign_list, key=lambda x: x["response_rate_pct"])
        top_volume_campaign = max(campaign_list, key=lambda x: x["brands_targeted"])

        return {
            "campaigns": campaign_list,
            "benchmarks": {
                "top_revenue_generator": {
                    "campaign_name": top_revenue_campaign["campaign_name"],
                    "confirmed_value_inr": top_revenue_campaign["confirmed_value_inr"],
                    "channel": top_revenue_campaign["channel"]
                },
                "top_response_rate": {
                    "campaign_name": top_response_campaign["campaign_name"],
                    "response_rate_pct": top_response_campaign["response_rate_pct"],
                    "channel": top_response_campaign["channel"]
                },
                "highest_outreach_volume": {
                    "campaign_name": top_volume_campaign["campaign_name"],
                    "brands_targeted": top_volume_campaign["brands_targeted"],
                    "channel": top_volume_campaign["channel"]
                }
            }
        }
