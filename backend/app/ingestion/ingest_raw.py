import os
import hashlib
import pandas as pd
from datetime import datetime
from sqlalchemy.orm import Session
from app.database import engine, Base, SessionLocal
from app.models.raw_models import (
    RawEvent, RawTarget, RawBrand, RawContact,
    RawCampaign, RawInteraction, RawBrandQualification,
    RawPartnerOpportunity, RawOpportunityHistory, RawSponsorActivation
)
from app.models.operational_models import OperationalPayment, OperationalTask

EXPECTED_SPONSOR_SHA256 = "12e3db14a56dacb3741b2bc67eeff3e74aff7c9fac0fcf7194800d195608b080"

def get_file_sha256(filepath: str) -> str:
    h = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(8192):
            h.update(chunk)
    return h.hexdigest()

def clean_timestamp(val):
    if pd.isnull(val):
        return None
    if isinstance(val, (datetime, pd.Timestamp)):
        return val.to_pydatetime()
    try:
        return pd.to_datetime(val).to_pydatetime()
    except Exception:
        return None

def clean_str(val):
    if pd.isnull(val):
        return None
    return str(val).strip()

def ingest_all(sponsor_excel_path: str = None) -> dict:
    if not sponsor_excel_path:
        # Locate project root directory
        current_dir = os.path.dirname(os.path.abspath(__file__))
        # current_dir is backend/app/ingestion -> go up 3 levels to SPONSORIQ root
        base_dir = os.path.abspath(os.path.join(current_dir, "..", "..", ".."))
        sponsor_excel_path = os.path.join(base_dir, "data", "raw", "Datasets", "Sponsor Dataset.xlsx")

    if not os.path.exists(sponsor_excel_path):
        raise FileNotFoundError(f"Source dataset not found at {sponsor_excel_path}")

    # 1. Cryptographic Immutability Verification
    current_hash = get_file_sha256(sponsor_excel_path)
    if current_hash != EXPECTED_SPONSOR_SHA256:
        raise ValueError(f"CRITICAL: Dataset SHA-256 hash mismatch! Expected {EXPECTED_SPONSOR_SHA256}, got {current_hash}")
    print(f"✓ Source dataset SHA-256 verified: {current_hash}")

    # 2. Initialize Database Tables
    Base.metadata.create_all(bind=engine)
    session: Session = SessionLocal()

    ingestion_stats = {}

    try:
        # Clear existing raw records to guarantee clean state
        session.query(RawEvent).delete()
        session.query(RawTarget).delete()
        session.query(RawBrand).delete()
        session.query(RawContact).delete()
        session.query(RawCampaign).delete()
        session.query(RawInteraction).delete()
        session.query(RawBrandQualification).delete()
        session.query(RawPartnerOpportunity).delete()
        session.query(RawOpportunityHistory).delete()
        session.query(RawSponsorActivation).delete()
        session.commit()

        # Ingest Event
        df_event = pd.read_excel(sponsor_excel_path, sheet_name="Event")
        for _, row in df_event.iterrows():
            session.add(RawEvent(
                event_name=clean_str(row["event_name"]),
                history_start=clean_timestamp(row["history_start"]),
                history_end=clean_timestamp(row["history_end"]),
                event_starts_at=clean_timestamp(row["event_starts_at"]),
                event_ends_at=clean_timestamp(row["event_ends_at"]),
                timezone=clean_str(row["timezone"]),
                currency=clean_str(row["currency"]),
                fictional=bool(row["fictional"])
            ))
        ingestion_stats["Event"] = len(df_event)

        # Ingest Targets
        df_targets = pd.read_excel(sponsor_excel_path, sheet_name="Targets")
        for _, row in df_targets.iterrows():
            session.add(RawTarget(
                effective_at=clean_timestamp(row["effective_at"]),
                qualified_brands_goal=int(row["qualified_brands_goal"]),
                confirmed_partnerships_goal=int(row["confirmed_partnerships_goal"]),
                target_version=clean_str(row["target_version"])
            ))
        ingestion_stats["Targets"] = len(df_targets)

        # Ingest Brands
        df_brands = pd.read_excel(sponsor_excel_path, sheet_name="Brands")
        for _, row in df_brands.iterrows():
            session.add(RawBrand(
                brand_id=clean_str(row["brand_id"]),
                brand_name=clean_str(row["brand_name"]),
                industry=clean_str(row["industry"]),
                owner_name=clean_str(row["owner_name"]),
                owner_id=clean_str(row["owner_id"]),
                created_at=clean_timestamp(row["created_at"])
            ))
        ingestion_stats["Brands"] = len(df_brands)

        # Ingest Sponsor contacts
        df_contacts = pd.read_excel(sponsor_excel_path, sheet_name="Sponsor contacts")
        for _, row in df_contacts.iterrows():
            session.add(RawContact(
                contact_id=clean_str(row["contact_id"]),
                contact_name=clean_str(row["contact_name"]),
                job_title=clean_str(row["job_title"]),
                brand_name=clean_str(row["brand_name"]),
                brand_id=clean_str(row["brand_id"]),
                created_at=clean_timestamp(row["created_at"])
            ))
        ingestion_stats["Sponsor contacts"] = len(df_contacts)

        # Ingest Sponsor campaigns
        df_campaigns = pd.read_excel(sponsor_excel_path, sheet_name="Sponsor campaigns")
        for _, row in df_campaigns.iterrows():
            session.add(RawCampaign(
                sponsor_campaign_id=clean_str(row["sponsor_campaign_id"]),
                campaign_name=clean_str(row["campaign_name"]),
                channel=clean_str(row["channel"]),
                objective=clean_str(row["objective"]),
                audience=clean_str(row["audience"]),
                owner_name=clean_str(row["owner_name"]),
                owner_id=clean_str(row["owner_id"]),
                planned_start_at=clean_timestamp(row["planned_start_at"]),
                planned_end_at=clean_timestamp(row["planned_end_at"]),
                created_at=clean_timestamp(row["created_at"])
            ))
        ingestion_stats["Sponsor campaigns"] = len(df_campaigns)

        # Ingest Sponsor interactions
        df_interactions = pd.read_excel(sponsor_excel_path, sheet_name="Sponsor interactions")
        for _, row in df_interactions.iterrows():
            session.add(RawInteraction(
                interaction_id=clean_str(row["interaction_id"]),
                attempt_id=clean_str(row["attempt_id"]),
                origin_interaction_id=clean_str(row["origin_interaction_id"]),
                brand_id=clean_str(row["brand_id"]),
                brand_name=clean_str(row["brand_name"]),
                contact_id=clean_str(row["contact_id"]),
                contact_name=clean_str(row["contact_name"]),
                sponsor_campaign_id=clean_str(row["sponsor_campaign_id"]),
                campaign_name=clean_str(row["campaign_name"]),
                channel=clean_str(row["channel"]),
                event_type=clean_str(row["event_type"]),
                outcome=clean_str(row["outcome"]),
                summary=clean_str(row["summary"]),
                owner_id=clean_str(row["owner_id"]),
                occurred_at=clean_timestamp(row["occurred_at"])
            ))
        ingestion_stats["Sponsor interactions"] = len(df_interactions)

        # Ingest Brand qualification
        df_quals = pd.read_excel(sponsor_excel_path, sheet_name="Brand qualification")
        for _, row in df_quals.iterrows():
            session.add(RawBrandQualification(
                history_id=clean_str(row["history_id"]),
                brand_id=clean_str(row["brand_id"]),
                brand_name=clean_str(row["brand_name"]),
                qualification_status=clean_str(row["qualification_status"]),
                reason=clean_str(row["reason"]),
                source_campaign_name=clean_str(row["source_campaign_name"]),
                sponsor_campaign_id=clean_str(row["sponsor_campaign_id"]),
                effective_at=clean_timestamp(row["effective_at"])
            ))
        ingestion_stats["Brand qualification"] = len(df_quals)

        # Ingest Partner opportunities
        df_opps = pd.read_excel(sponsor_excel_path, sheet_name="Partner opportunities")
        for _, row in df_opps.iterrows():
            session.add(RawPartnerOpportunity(
                opportunity_id=clean_str(row["opportunity_id"]),
                opportunity_name=clean_str(row["opportunity_name"]),
                brand_id=clean_str(row["brand_id"]),
                brand_name=clean_str(row["brand_name"]),
                primary_contact_id=clean_str(row["primary_contact_id"]),
                primary_contact_name=clean_str(row["primary_contact_name"]),
                sponsor_campaign_id=clean_str(row["sponsor_campaign_id"]),
                originating_campaign_name=clean_str(row["originating_campaign_name"]),
                support_type=clean_str(row["support_type"]),
                created_at=clean_timestamp(row["created_at"])
            ))
        ingestion_stats["Partner opportunities"] = len(df_opps)

        # Ingest Opportunity history
        df_opp_hist = pd.read_excel(sponsor_excel_path, sheet_name="Opportunity history")
        for _, row in df_opp_hist.iterrows():
            session.add(RawOpportunityHistory(
                history_id=clean_str(row["history_id"]),
                opportunity_id=clean_str(row["opportunity_id"]),
                opportunity_name=clean_str(row["opportunity_name"]),
                brand_id=clean_str(row["brand_id"]),
                brand_name=clean_str(row["brand_name"]),
                stage=clean_str(row["stage"]),
                proposed_value_inr=float(row["proposed_value_inr"]) if pd.notnull(row["proposed_value_inr"]) else 0.0,
                confirmed_value_inr=float(row["confirmed_value_inr"]) if pd.notnull(row["confirmed_value_inr"]) else 0.0,
                owner_name=clean_str(row["owner_name"]),
                owner_id=clean_str(row["owner_id"]),
                effective_at=clean_timestamp(row["effective_at"])
            ))
        ingestion_stats["Opportunity history"] = len(df_opp_hist)

        # Ingest Sponsor activations
        df_activations = pd.read_excel(sponsor_excel_path, sheet_name="Sponsor activations")
        for _, row in df_activations.iterrows():
            session.add(RawSponsorActivation(
                activation_id=clean_str(row["activation_id"]),
                brand_id=clean_str(row["brand_id"]),
                brand_name=clean_str(row["brand_name"]),
                opportunity_id=clean_str(row["opportunity_id"]),
                opportunity_name=clean_str(row["opportunity_name"]),
                attendee_campaign_id=clean_str(row["attendee_campaign_id"]),
                attendee_campaign_name=clean_str(row["attendee_campaign_name"]),
                activation_note=clean_str(row["activation_note"]),
                linked_at=clean_timestamp(row["linked_at"])
            ))
        ingestion_stats["Sponsor activations"] = len(df_activations)

        # Initialize sample seed operational tasks if table is empty
        if session.query(OperationalTask).count() == 0:
            sample_tasks = [
                OperationalTask(
                    title="Follow up with Cedar Pantry on 50% Balance Settlement",
                    description="Invoice INV-2026-FUG-109 balance of INR 55,000 due before booth setup on April 10.",
                    brand_id="A017",
                    brand_name="Cedar Pantry",
                    opportunity_id="O017",
                    assigned_to="Riya Kapoor",
                    due_date="2026-04-02",
                    priority="urgent",
                    status="pending",
                    created_by="FINANCE_LEAD",
                    ai_recommendation_reason="Contract confirmed, 50% advance collected. Balance required before vendor credentials issuance."
                ),
                OperationalTask(
                    title="Send Activation Specs & Electrical Load to Mosaic Mobility",
                    description="Confirm 3-phase power and vehicle ramp clearance at the EV Display Arena.",
                    brand_id="A003",
                    brand_name="Mosaic Mobility",
                    opportunity_id="O004",
                    assigned_to="Kabir Shah",
                    due_date="2026-04-03",
                    priority="high",
                    status="in_progress",
                    created_by="ACTIVATION_LEAD",
                    ai_recommendation_reason="Title partner with 100% payment settled. Immediate activation onboarding needed."
                ),
                OperationalTask(
                    title="Re-engage Daybreak Living on Footfall Analytics",
                    description="Deliver updated demographic breakdown and campus turnout estimates to close negotiation.",
                    brand_id="A005",
                    brand_name="Daybreak Living",
                    opportunity_id="O005",
                    assigned_to="Nisha Rao",
                    due_date="2026-04-04",
                    priority="high",
                    status="pending",
                    created_by="AI_AGENT_APPROVED",
                    ai_recommendation_reason="Deal stalled 16 days in negotiation. Top candidate to close the 4-deal festival gap."
                ),
                OperationalTask(
                    title="Execute Commercial Invoice for Solstice Apparel",
                    description="Generate invoice for confirmed Title Partner package (INR 95,000).",
                    brand_id="A012",
                    brand_name="Solstice Apparel",
                    opportunity_id="O012",
                    assigned_to="Meera Iyer",
                    due_date="2026-04-05",
                    priority="medium",
                    status="completed",
                    created_by="MANAGER",
                    ai_recommendation_reason="Contractual agreement reached. Advance collection needed for stage banner printing."
                ),
                OperationalTask(
                    title="Review Main Stage Branding Proofs with Beardo",
                    description="Sign off on backlit archway logo and Grooming Lounge backdrop print files.",
                    brand_id="A001",
                    brand_name="Beardo",
                    opportunity_id="O001",
                    assigned_to="Riya Kapoor",
                    due_date="2026-04-06",
                    priority="high",
                    status="in_progress",
                    created_by="ACTIVATION_LEAD",
                    ai_recommendation_reason="High-yield sponsor (INR 120,000) fully paid. Stage production deadline April 8."
                ),
                OperationalTask(
                    title="Coordinate Stage 2 Sound Check with Juniper Foods",
                    description="Confirm VIP sampling pass allocation and beverage tasting schedule for Day 1.",
                    brand_id="A002",
                    brand_name="Juniper Foods",
                    opportunity_id="O002",
                    assigned_to="Kabir Shah",
                    due_date="2026-04-07",
                    priority="medium",
                    status="completed",
                    created_by="MANAGER",
                    ai_recommendation_reason="Beverage partner fully settled. F&B license checklist verified."
                ),
                OperationalTask(
                    title="Deliver Footfall Heatmaps to Maple Devices",
                    description="Share Tier-1 Metro student demographics and experiential zone foot traffic projections.",
                    brand_id="A006",
                    brand_name="Maple Devices",
                    opportunity_id="O007",
                    assigned_to="Nisha Rao",
                    due_date="2026-04-08",
                    priority="urgent",
                    status="pending",
                    created_by="AI_AGENT_APPROVED",
                    ai_recommendation_reason="50% advance received. Sponsor requested engagement projections before activating campus ambassadors."
                ),
                OperationalTask(
                    title="Finalize Food Village Waste Management with Bramble Pantry",
                    description="Coordinate organic waste bins and recycling staff support for food vendor booths.",
                    brand_id="A017",
                    brand_name="Bramble Pantry",
                    opportunity_id="O018",
                    assigned_to="Meera Iyer",
                    due_date="2026-04-09",
                    priority="medium",
                    status="completed",
                    created_by="MANAGER",
                    ai_recommendation_reason="Booth location confirmed at South Quad. Sanitation compliance sign-off required."
                )
            ]
            session.add_all(sample_tasks)

        # Initialize operational commercial payments ledger if table is empty
        if session.query(OperationalPayment).count() == 0:
            from app.models.operational_models import generate_uuid
            initial_payments = [
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O001",
                    brand_id="A001",
                    brand_name="Beardo",
                    invoice_number="INV-2025-0101",
                    invoice_amount_inr=200000.0,
                    amount_received_inr=200000.0,
                    payment_status="fully_paid",
                    payment_date="2025-02-18",
                    receipt_reference="HDFC-RTGS-89211",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O004",
                    brand_id="A003",
                    brand_name="Mosaic Mobility",
                    invoice_number="INV-2025-0102",
                    invoice_amount_inr=150000.0,
                    amount_received_inr=75000.0,
                    payment_status="partially_paid",
                    payment_date="2025-03-22",
                    receipt_reference="ICICI-NEFT-44102",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O003",
                    brand_id="A002",
                    brand_name="Juniper Foods",
                    invoice_number="INV-2025-0103",
                    invoice_amount_inr=120000.0,
                    amount_received_inr=120000.0,
                    payment_status="fully_paid",
                    payment_date="2025-02-28",
                    receipt_reference="AXIS-IMPS-77291",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O005",
                    brand_id="A004",
                    brand_name="Harbor Beverages",
                    invoice_number="INV-2025-0104",
                    invoice_amount_inr=100000.0,
                    amount_received_inr=100000.0,
                    payment_status="fully_paid",
                    payment_date="2025-03-05",
                    receipt_reference="SBI-RTGS-33108",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O007",
                    brand_id="A006",
                    brand_name="Maple Devices",
                    invoice_number="INV-2025-0105",
                    invoice_amount_inr=90000.0,
                    amount_received_inr=45000.0,
                    payment_status="partially_paid",
                    payment_date="2025-03-12",
                    receipt_reference="KOTAK-NEFT-99120",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O013",
                    brand_id="A012",
                    brand_name="Aster Living",
                    invoice_number="INV-2025-0106",
                    invoice_amount_inr=125000.0,
                    amount_received_inr=125000.0,
                    payment_status="fully_paid",
                    payment_date="2025-03-15",
                    receipt_reference="HDFC-NEFT-61209",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O018",
                    brand_id="A017",
                    brand_name="Bramble Pantry",
                    invoice_number="INV-2025-0116",
                    invoice_amount_inr=80000.0,
                    amount_received_inr=80000.0,
                    payment_status="fully_paid",
                    payment_date="2025-04-05",
                    receipt_reference="AXIS-RTGS-55410",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O010",
                    brand_id="A009",
                    brand_name="Aster Devices",
                    invoice_number="INV-2025-0117",
                    invoice_amount_inr=80000.0,
                    amount_received_inr=40000.0,
                    payment_status="partially_paid",
                    payment_date="2025-04-06",
                    receipt_reference="ICICI-NEFT-77610",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O009",
                    brand_id="A008",
                    brand_name="Aster Studio",
                    invoice_number="INV-2025-0118",
                    invoice_amount_inr=65000.0,
                    amount_received_inr=65000.0,
                    payment_status="fully_paid",
                    payment_date="2025-04-07",
                    receipt_reference="SBI-IMPS-12903",
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O017",
                    brand_id="A016",
                    brand_name="Aster Works",
                    invoice_number="INV-2025-0119",
                    invoice_amount_inr=65000.0,
                    amount_received_inr=0.0,
                    payment_status="invoiced",
                    payment_date=None,
                    receipt_reference=None,
                    logged_by="FINANCE_LEAD"
                ),
                OperationalPayment(
                    id=generate_uuid(),
                    opportunity_id="O026",
                    brand_id="A025",
                    brand_name="Bramble Threads",
                    invoice_number="INV-2025-0120",
                    invoice_amount_inr=60000.0,
                    amount_received_inr=60000.0,
                    payment_status="fully_paid",
                    payment_date="2025-04-08",
                    receipt_reference="HDFC-NEFT-99412",
                    logged_by="FINANCE_LEAD"
                )
            ]
            session.add_all(initial_payments)

        session.commit()
        print("✓ All tables ingested successfully into database!")
        return ingestion_stats

    except Exception as e:
        session.rollback()
        raise e
    finally:
        session.close()

if __name__ == "__main__":
    stats = ingest_all()
    print("Ingestion Summary:", stats)
