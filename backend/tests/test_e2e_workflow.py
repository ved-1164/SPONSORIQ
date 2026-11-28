import os
import sys
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.main import app
from app.ingestion.ingest_raw import get_file_sha256, EXPECTED_SPONSOR_SHA256

client = TestClient(app)

def test_e2e_demo_story():
    print("\n--- STEP 1: Verify Dashboard Target Gap ---")
    kpi_res = client.get("/api/kpis/summary")
    assert kpi_res.status_code == 200
    kpis = kpi_res.json()
    assert kpis["targets"]["confirmed_partnerships_goal"] == 28
    assert kpis["actuals"]["confirmed_partnerships"] == 24
    assert kpis["gaps"]["partnership_gap"] == 4
    print(f"✓ Target confirmed: 28 goal vs 24 actual (Shortfall: {kpis['gaps']['partnership_gap']} deals)")

    print("\n--- STEP 2: Verify Visual Analytics Payload for 8 Hero Charts ---")
    vis_res = client.get("/api/visual-analytics")
    assert vis_res.status_code == 200
    vis = vis_res.json()
    assert len(vis["revenue_over_time"]) >= 6
    assert len(vis["revenue_composition"]) >= 5
    assert len(vis["waterfall_funnel"]) == 7
    assert len(vis["risk_matrix"]) > 0
    assert len(vis["ai_insights"]) == 4
    print("✓ Visual analytics returned complete payloads for all 8 hero charts and deep-dive sections.")

    print("\n--- STEP 3: Verify Top 10 Explainable Brand Prioritization ---")
    brands_res = client.get("/api/brands?limit=10")
    assert brands_res.status_code == 200
    brands = brands_res.json()
    assert len(brands) == 10
    top_brand = brands[0]
    assert "score_breakdown" in top_brand
    assert top_brand["total_score"] >= brands[1]["total_score"]
    print(f"✓ Top Brand: {top_brand['brand_name']} (Score: {top_brand['total_score']}/100)")

    print("\n--- STEP 4: Verify Stalled Deals Detector ---")
    stalled_res = client.get("/api/opportunities/stalled?threshold_days=14")
    assert stalled_res.status_code == 200
    stalled = stalled_res.json()
    print(f"✓ Identified {len(stalled)} stalled deals with >14 days of inactivity.")

    print("\n--- STEP 5: Verify Human-in-the-Loop Task Approval Flow ---")
    # Simulate user approving an AI proposed task
    action_payload = {
        "title": "Closing meeting with Mosaic Mobility",
        "brand_name": "Mosaic Mobility",
        "brand_id": "A003",
        "assigned_to": "Riya Kapoor",
        "due_date": "2025-04-08",
        "priority": "urgent",
        "reason": "Top priority deal valued at INR 120,000 stalled in negotiation."
    }
    approve_res = client.post("/api/agent/approve-action", json={
        "action_type": "create_task",
        "action_payload": action_payload,
        "approved_by": "SPONSOR_DIRECTOR"
    })
    assert approve_res.status_code == 200
    task_res = approve_res.json()
    assert task_res["status"] == "success"
    task_id = task_res["result"]["task_id"]
    print(f"✓ Human approval executed. Task persisted in operational layer: {task_id}")

    # Check task appears in task list
    tasks_list_res = client.get("/api/tasks")
    assert tasks_list_res.status_code == 200
    task_ids = [t["task_id"] for t in tasks_list_res.json()]
    assert task_id in task_ids
    print(f"✓ Task verified in operational task registry.")

    print("\n--- STEP 6: Verify What-If Simulator Execution ---")
    sim_res = client.post("/api/simulation/run", json={
        "lost_deal_ids": ["O001", "O004"],
        "outreach_volume_multiplier": 1.25,
        "conversion_rate_lift_pct": 15.0,
        "avg_deal_size_lift_pct": 10.0
    })
    assert sim_res.status_code == 200
    sim = sim_res.json()["simulation_result"]
    assert sim["projected_confirmed_deals"] > 0
    assert sim["lost_deals_impact_inr"] > 0
    print(f"✓ What-If simulation executed: Projected deals = {sim['projected_confirmed_deals']}, Lost deals impact = INR {sim['lost_deals_impact_inr']:,.0f}")

    print("\n--- STEP 7: Verify Cryptographic Source Immutability ---")
    raw_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data", "raw", "Datasets", "Sponsor Dataset.xlsx")
    current_hash = get_file_sha256(raw_path)
    assert current_hash == EXPECTED_SPONSOR_SHA256
    print(f"✓ Non-negotiable integrity check passed: SHA-256 hash is unchanged ({current_hash})")
