import os
import sys
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.raw_models import (
    RawEvent, RawTarget, RawBrand, RawContact,
    RawCampaign, RawInteraction, RawBrandQualification,
    RawPartnerOpportunity, RawOpportunityHistory, RawSponsorActivation
)
from app.ingestion.ingest_raw import get_file_sha256, EXPECTED_SPONSOR_SHA256

EXPECTED_COUNTS = {
    "Event": 1,
    "Targets": 2,
    "Brands": 180,
    "Sponsor contacts": 270,
    "Sponsor campaigns": 6,
    "Sponsor interactions": 953,
    "Brand qualification": 434,
    "Partner opportunities": 58,
    "Opportunity history": 230,
    "Sponsor activations": 3
}

def reconcile():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    base_dir = os.path.abspath(os.path.join(current_dir, "..", "..", ".."))
    sponsor_excel_path = os.path.join(base_dir, "data", "raw", "Datasets", "Sponsor Dataset.xlsx")

    print("=== SPONSORIQ RECONCILIATION & INTEGRITY TEST ===")
    
    # 1. SHA-256 Check
    sha256_hash = get_file_sha256(sponsor_excel_path)
    assert sha256_hash == EXPECTED_SPONSOR_SHA256, f"Hash mismatch: {sha256_hash}"
    print(f"✓ SHA-256 Hash Matched: {sha256_hash}")

    session: Session = SessionLocal()
    try:
        actual_counts = {
            "Event": session.query(RawEvent).count(),
            "Targets": session.query(RawTarget).count(),
            "Brands": session.query(RawBrand).count(),
            "Sponsor contacts": session.query(RawContact).count(),
            "Sponsor campaigns": session.query(RawCampaign).count(),
            "Sponsor interactions": session.query(RawInteraction).count(),
            "Brand qualification": session.query(RawBrandQualification).count(),
            "Partner opportunities": session.query(RawPartnerOpportunity).count(),
            "Opportunity history": session.query(RawOpportunityHistory).count(),
            "Sponsor activations": session.query(RawSponsorActivation).count()
        }

        print("\n--- Row Count Verification ---")
        for table, expected in EXPECTED_COUNTS.items():
            actual = actual_counts[table]
            assert actual == expected, f"Row count mismatch for {table}! Expected {expected}, got {actual}"
            print(f"✓ {table:25}: {actual} rows (Exact match)")

        # 2. Foreign Key Validations
        print("\n--- Foreign Key Integrity Checks ---")
        brand_ids = set(r[0] for r in session.query(RawBrand.brand_id).all())
        campaign_ids = set(r[0] for r in session.query(RawCampaign.sponsor_campaign_id).all())
        contact_ids = set(r[0] for r in session.query(RawContact.contact_id).all())
        opp_ids = set(r[0] for r in session.query(RawPartnerOpportunity.opportunity_id).all())

        # Check interactions FKs
        for inter in session.query(RawInteraction).all():
            assert inter.brand_id in brand_ids, f"Invalid brand_id in interaction: {inter.interaction_id}"
            assert inter.contact_id in contact_ids, f"Invalid contact_id in interaction: {inter.interaction_id}"
            assert inter.sponsor_campaign_id in campaign_ids, f"Invalid campaign_id in interaction: {inter.interaction_id}"
        print("✓ All 953 interactions map cleanly to existing brands, contacts, and campaigns.")

        # Check opportunities FKs
        for opp in session.query(RawPartnerOpportunity).all():
            assert opp.brand_id in brand_ids, f"Invalid brand_id in opportunity: {opp.opportunity_id}"
            assert opp.primary_contact_id in contact_ids, f"Invalid contact_id in opportunity: {opp.opportunity_id}"
            assert opp.sponsor_campaign_id in campaign_ids, f"Invalid campaign_id in opportunity: {opp.opportunity_id}"
        print("✓ All 58 partner opportunities map cleanly to existing brands, contacts, and campaigns.")

        # Check opportunity history FKs
        for hist in session.query(RawOpportunityHistory).all():
            assert hist.opportunity_id in opp_ids, f"Invalid opportunity_id in history: {hist.history_id}"
            assert hist.brand_id in brand_ids, f"Invalid brand_id in history: {hist.history_id}"
        print("✓ All 230 opportunity history snapshots map cleanly to opportunities and brands.")

        # 3. Clean Deduped Analytics Checks
        print("\n--- Cleaned Deduplication Assertions ---")
        unique_interactions = len(set(r[0] for r in session.query(RawInteraction.interaction_id).all()))
        assert unique_interactions == 950, f"Expected 950 unique interaction_ids, got {unique_interactions}"
        print(f"✓ 950 unique interactions confirmed (3 retry rows properly isolated).")

        unique_quals = len(set(r[0] for r in session.query(RawBrandQualification.history_id).all()))
        assert unique_quals == 433, f"Expected 433 unique qualification histories, got {unique_quals}"
        print(f"✓ 433 unique brand qualification histories confirmed (1 retry row properly isolated).")

        unique_opp_hists = len(set(r[0] for r in session.query(RawOpportunityHistory.history_id).all()))
        assert unique_opp_hists == 228, f"Expected 228 unique opportunity snapshots, got {unique_opp_hists}"
        print(f"✓ 228 unique opportunity snapshots confirmed (2 retry rows properly isolated).")

        print("\n==========================================")
        print("✓ RECONCILIATION COMPLETE: 100% PASSING!")
        print("==========================================")

    finally:
        session.close()

if __name__ == "__main__":
    reconcile()
