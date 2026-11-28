from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.database import get_db
from app.services.kpi_service import KPIService
from app.services.funnel_service import FunnelService
from app.services.brand_scoring_service import BrandScoringService
from app.services.campaign_service import CampaignService
from app.services.opportunity_service import OpportunityService
from app.services.simulation_service import SimulationService
from app.services.payment_service import PaymentService
from app.services.task_service import TaskService
from app.services.visual_analytics_service import VisualAnalyticsService
from app.schemas.schemas import (
    TaskCreateRequest, TaskStatusUpdateRequest,
    OpportunityStageUpdateRequest, PaymentRecordRequest, PaymentUpdateRequest,
    SimulationRequest
)

api_router = APIRouter()

# -----------------
# 1. KPIS & TARGETS
# -----------------
@api_router.get("/kpis/summary")
def get_kpis(db: Session = Depends(get_db)):
    return KPIService.get_kpi_summary(db)

@api_router.get("/visual-analytics")
def get_visual_analytics(db: Session = Depends(get_db)):
    return VisualAnalyticsService.get_complete_visual_analytics(db)

# -----------------
# 2. FUNNEL METRICS
# -----------------
@api_router.get("/funnel/metrics")
def get_funnel(db: Session = Depends(get_db)):
    return FunnelService.get_funnel_metrics(db)

# -----------------
# 3. BRAND INTELLIGENCE
# -----------------
@api_router.get("/brands")
def get_brands(
    industry: Optional[str] = Query(None),
    min_score: float = Query(0.0),
    limit: int = Query(180),
    db: Session = Depends(get_db)
):
    return BrandScoringService.get_scored_brands(db, industry=industry, min_score=min_score, limit=limit)

@api_router.get("/brands/{brand_id}")
def get_brand_profile(brand_id: str, db: Session = Depends(get_db)):
    profile = BrandScoringService.get_brand_profile(db, brand_id=brand_id)
    if not profile:
        raise HTTPException(status_code=404, detail=f"Brand {brand_id} not found.")
    return profile

# -----------------
# 4. CAMPAIGN MANAGEMENT
# -----------------
@api_router.get("/campaigns")
def get_campaigns(db: Session = Depends(get_db)):
    return CampaignService.get_campaign_metrics(db)

@api_router.get("/campaigns/compare")
def compare_campaigns(db: Session = Depends(get_db)):
    return CampaignService.compare_campaigns(db)

# -----------------
# 5. DEAL PIPELINE (KANBAN)
# -----------------
@api_router.get("/opportunities/pipeline")
def get_pipeline(db: Session = Depends(get_db)):
    return OpportunityService.get_pipeline(db)

@api_router.post("/opportunities/{opportunity_id}/stage")
def update_deal_stage(
    opportunity_id: str,
    req: OpportunityStageUpdateRequest,
    db: Session = Depends(get_db)
):
    try:
        return OpportunityService.update_opportunity_stage(
            db,
            opportunity_id=opportunity_id,
            new_stage=req.new_stage,
            updated_by=req.updated_by,
            notes=req.notes
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))



@api_router.get("/opportunities/stalled")
def get_stalled_deals(
    threshold_days: int = Query(14),
    db: Session = Depends(get_db)
):
    return OpportunityService.identify_stalled_deals(db, threshold_days=threshold_days)

# -----------------
# 6. WHAT-IF REVENUE SIMULATOR
# -----------------
@api_router.post("/simulation/run")
def run_simulation(
    req: SimulationRequest,
    db: Session = Depends(get_db)
):
    return SimulationService.run_what_if_scenario(
        db,
        lost_deal_ids=req.lost_deal_ids,
        outreach_volume_multiplier=req.outreach_volume_multiplier,
        conversion_rate_lift_pct=req.conversion_rate_lift_pct,
        avg_deal_size_lift_pct=req.avg_deal_size_lift_pct
    )

# -----------------
# 7. PAYMENTS & COLLECTIONS
# -----------------
@api_router.get("/payments/overview")
def get_payments_overview(db: Session = Depends(get_db)):
    return PaymentService.get_collection_overview(db)

@api_router.post("/payments/record")
def record_payment(
    req: PaymentRecordRequest,
    db: Session = Depends(get_db)
):
    try:
        return PaymentService.record_payment(
            db,
            opportunity_id=req.opportunity_id,
            brand_id=req.brand_id,
            brand_name=req.brand_name,
            invoice_number=req.invoice_number,
            invoice_amount_inr=req.invoice_amount_inr,
            amount_received_inr=req.amount_received_inr,
            payment_status=req.payment_status,
            payment_date=req.payment_date,
            receipt_reference=req.receipt_reference,
            logged_by=req.logged_by
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.patch("/payments/{payment_id}")
def update_payment(
    payment_id: str,
    req: PaymentUpdateRequest,
    db: Session = Depends(get_db)
):
    try:
        return PaymentService.update_payment(
            session=db,
            payment_id=payment_id,
            amount_received_inr=req.amount_received_inr,
            payment_status=req.payment_status,
            receipt_reference=req.receipt_reference,
            payment_date=req.payment_date
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.get("/payments/confirmed-sponsors")
def get_confirmed_sponsors(db: Session = Depends(get_db)):
    return PaymentService.get_confirmed_sponsors(db)

# -----------------
# 8. TASK MANAGER
# -----------------
@api_router.get("/tasks")
def list_tasks(
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    assigned_to: Optional[str] = Query(None),
    brand_id: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    return TaskService.list_tasks(
        db, status=status, priority=priority, assigned_to=assigned_to, brand_id=brand_id
    )

@api_router.post("/tasks")
def create_task(
    req: TaskCreateRequest,
    db: Session = Depends(get_db)
):
    return TaskService.create_task(
        db,
        title=req.title,
        description=req.description,
        brand_id=req.brand_id,
        brand_name=req.brand_name,
        opportunity_id=req.opportunity_id,
        campaign_id=req.campaign_id,
        assigned_to=req.assigned_to,
        due_date=req.due_date,
        priority=req.priority,
        created_by=req.created_by,
        ai_recommendation_reason=req.ai_recommendation_reason
    )

@api_router.patch("/tasks/{task_id}/status")
def update_task_status(
    task_id: str,
    req: TaskStatusUpdateRequest,
    db: Session = Depends(get_db)
):
    try:
        return TaskService.update_task_status(
            db, task_id=task_id, new_status=req.status, updated_by=req.updated_by
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


