from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text
from app.database import Base

# ==========================================
# LAYER 1: IMMUTABLE RAW TABLES
# Exact mirror of historical spreadsheet sheets
# ==========================================

class RawEvent(Base):
    __tablename__ = "source_raw_events"
    id = Column(Integer, primary_key=True, autoincrement=True)
    event_name = Column(String, nullable=False)
    history_start = Column(DateTime, nullable=True)
    history_end = Column(DateTime, nullable=True)
    event_starts_at = Column(DateTime, nullable=True)
    event_ends_at = Column(DateTime, nullable=True)
    timezone = Column(String, nullable=False, default="Asia/Kolkata")
    currency = Column(String, nullable=False, default="INR")
    fictional = Column(Boolean, default=True)

class RawTarget(Base):
    __tablename__ = "source_raw_targets"
    id = Column(Integer, primary_key=True, autoincrement=True)
    effective_at = Column(DateTime, nullable=False)
    qualified_brands_goal = Column(Integer, nullable=False)
    confirmed_partnerships_goal = Column(Integer, nullable=False)
    target_version = Column(String, nullable=False)

class RawBrand(Base):
    __tablename__ = "source_raw_brands"
    id = Column(Integer, primary_key=True, autoincrement=True)
    brand_id = Column(String, nullable=False, index=True)
    brand_name = Column(String, nullable=False, index=True)
    industry = Column(String, nullable=False, index=True)
    owner_name = Column(String, nullable=False)
    owner_id = Column(String, nullable=False)
    created_at = Column(DateTime, nullable=False)

class RawContact(Base):
    __tablename__ = "source_raw_contacts"
    id = Column(Integer, primary_key=True, autoincrement=True)
    contact_id = Column(String, nullable=False, index=True)
    contact_name = Column(String, nullable=False)
    job_title = Column(String, nullable=False)
    brand_name = Column(String, nullable=False)
    brand_id = Column(String, nullable=False, index=True)
    created_at = Column(DateTime, nullable=False)

class RawCampaign(Base):
    __tablename__ = "source_raw_campaigns"
    id = Column(Integer, primary_key=True, autoincrement=True)
    sponsor_campaign_id = Column(String, nullable=False, index=True)
    campaign_name = Column(String, nullable=False)
    channel = Column(String, nullable=False, index=True)
    objective = Column(Text, nullable=False)
    audience = Column(Text, nullable=False)
    owner_name = Column(String, nullable=False)
    owner_id = Column(String, nullable=False)
    planned_start_at = Column(DateTime, nullable=True)
    planned_end_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False)

class RawInteraction(Base):
    __tablename__ = "source_raw_interactions"
    id = Column(Integer, primary_key=True, autoincrement=True)
    interaction_id = Column(String, nullable=False, index=True)
    attempt_id = Column(String, nullable=False, index=True)
    origin_interaction_id = Column(String, nullable=True)
    brand_id = Column(String, nullable=False, index=True)
    brand_name = Column(String, nullable=False)
    contact_id = Column(String, nullable=False, index=True)
    contact_name = Column(String, nullable=False)
    sponsor_campaign_id = Column(String, nullable=False, index=True)
    campaign_name = Column(String, nullable=False)
    channel = Column(String, nullable=False)
    event_type = Column(String, nullable=False, index=True)
    outcome = Column(String, nullable=False, index=True)
    summary = Column(Text, nullable=True)
    owner_id = Column(String, nullable=False)
    occurred_at = Column(DateTime, nullable=False, index=True)

class RawBrandQualification(Base):
    __tablename__ = "source_raw_brand_qualifications"
    id = Column(Integer, primary_key=True, autoincrement=True)
    history_id = Column(String, nullable=False, index=True)
    brand_id = Column(String, nullable=False, index=True)
    brand_name = Column(String, nullable=False)
    qualification_status = Column(String, nullable=False, index=True)
    reason = Column(Text, nullable=True)
    source_campaign_name = Column(String, nullable=True)
    sponsor_campaign_id = Column(String, nullable=False)
    effective_at = Column(DateTime, nullable=False, index=True)

class RawPartnerOpportunity(Base):
    __tablename__ = "source_raw_partner_opportunities"
    id = Column(Integer, primary_key=True, autoincrement=True)
    opportunity_id = Column(String, nullable=False, index=True)
    opportunity_name = Column(String, nullable=False)
    brand_id = Column(String, nullable=False, index=True)
    brand_name = Column(String, nullable=False)
    primary_contact_id = Column(String, nullable=False)
    primary_contact_name = Column(String, nullable=False)
    sponsor_campaign_id = Column(String, nullable=False)
    originating_campaign_name = Column(String, nullable=False)
    support_type = Column(String, nullable=False)
    created_at = Column(DateTime, nullable=False)

class RawOpportunityHistory(Base):
    __tablename__ = "source_raw_opportunity_history"
    id = Column(Integer, primary_key=True, autoincrement=True)
    history_id = Column(String, nullable=False, index=True)
    opportunity_id = Column(String, nullable=False, index=True)
    opportunity_name = Column(String, nullable=False)
    brand_id = Column(String, nullable=False, index=True)
    brand_name = Column(String, nullable=False)
    stage = Column(String, nullable=False, index=True)
    proposed_value_inr = Column(Float, nullable=False, default=0.0)
    confirmed_value_inr = Column(Float, nullable=False, default=0.0)
    owner_name = Column(String, nullable=False)
    owner_id = Column(String, nullable=False)
    effective_at = Column(DateTime, nullable=False, index=True)

class RawSponsorActivation(Base):
    __tablename__ = "source_raw_sponsor_activations"
    id = Column(Integer, primary_key=True, autoincrement=True)
    activation_id = Column(String, nullable=False, index=True)
    brand_id = Column(String, nullable=False)
    brand_name = Column(String, nullable=False)
    opportunity_id = Column(String, nullable=False)
    opportunity_name = Column(String, nullable=False)
    attendee_campaign_id = Column(String, nullable=False)
    attendee_campaign_name = Column(String, nullable=False)
    activation_note = Column(Text, nullable=True)
    linked_at = Column(DateTime, nullable=False)
