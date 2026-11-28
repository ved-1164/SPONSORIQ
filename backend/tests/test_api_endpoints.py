import os
import sys
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_kpi_summary():
    response = client.get("/api/kpis/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["targets"]["confirmed_partnerships_goal"] == 28
    assert data["actuals"]["confirmed_partnerships"] == 24
    assert data["actuals"]["confirmed_value_inr"] == 2240000.0
    assert data["actuals"]["qualified_brands"] == 60
    assert data["gaps"]["partnership_gap"] == 4

def test_funnel_metrics():
    response = client.get("/api/funnel/metrics")
    assert response.status_code == 200
    data = response.json()
    assert len(data["stages"]) == 6
    assert data["stages"][0]["count"] == 180 # total brands
    assert data["stages"][5]["count"] == 24 # confirmed partnerships

def test_brands_endpoint():
    response = client.get("/api/brands?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 10
    # verify highest score is at index 0
    assert data[0]["total_score"] >= data[1]["total_score"]
    assert "score_breakdown" in data[0]

def test_campaigns_endpoint():
    response = client.get("/api/campaigns")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 6
    # verify SC01 - SC06 exist
    campaign_ids = [c["campaign_id"] for c in data]
    assert "SC01" in campaign_ids
    assert "SC02" in campaign_ids

def test_pipeline_endpoint():
    response = client.get("/api/opportunities/pipeline")
    assert response.status_code == 200
    data = response.json()
    assert data["total_deals"] == 58
    assert len(data["stages"]["partner_confirmed"]["deals"]) == 24

def test_what_if_simulation():
    payload = {
        "lost_deal_ids": ["O001", "O004"],
        "outreach_volume_multiplier": 1.2,
        "conversion_rate_lift_pct": 10.0
    }
    response = client.post("/api/simulation/run", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "simulation_result" in data
    assert data["simulation_result"]["lost_deals_impact_inr"] > 0

def test_task_management_flow():
    # 1. Create a task
    task_payload = {
        "title": "Test Sponsor Outreach",
        "assigned_to": "Riya Kapoor",
        "priority": "high",
        "brand_name": "Beardo",
        "brand_id": "A001"
    }
    create_resp = client.post("/api/tasks", json=task_payload)
    assert create_resp.status_code == 200
    task_id = create_resp.json()["task_id"]

    # 2. Update task status
    update_resp = client.patch(f"/api/tasks/{task_id}/status", json={"status": "completed"})
    assert update_resp.status_code == 200
    assert update_resp.json()["new_status"] == "completed"

def test_agent_chat_fallback():
    chat_payload = {
        "message": "Why are we behind our sponsorship target?",
        "history": []
    }
    response = client.post("/api/agent/chat", json=chat_payload)
    assert response.status_code == 200
    data = response.json()
    assert "content" in data
    assert len(data["content"]) > 0
