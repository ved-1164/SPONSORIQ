from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# Task schemas
class TaskCreateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    brand_id: Optional[str] = None
    brand_name: Optional[str] = None
    opportunity_id: Optional[str] = None
    campaign_id: Optional[str] = None
    assigned_to: str = "Riya Kapoor"
    due_date: str = "2025-04-10"
    priority: str = "medium"
    created_by: str = "MANAGER"
    ai_recommendation_reason: Optional[str] = None

class TaskStatusUpdateRequest(BaseModel):
    status: str
    updated_by: str = "MANAGER"

# Opportunity schemas
class OpportunityStageUpdateRequest(BaseModel):
    new_stage: str
    updated_by: str = "MANAGER"
    notes: Optional[str] = None

# Payment schemas
class PaymentRecordRequest(BaseModel):
    opportunity_id: str
    brand_id: str
    brand_name: str
    invoice_number: str
    invoice_amount_inr: float
    amount_received_inr: float = 0.0
    payment_status: str = "invoiced"
    payment_date: Optional[str] = None
    receipt_reference: Optional[str] = None
    logged_by: str = "MANAGER"

class PaymentUpdateRequest(BaseModel):
    amount_received_inr: float
    payment_status: str
    receipt_reference: Optional[str] = None
    payment_date: Optional[str] = None

# Simulation schemas
class SimulationRequest(BaseModel):
    lost_deal_ids: Optional[List[str]] = Field(default_factory=list)
    outreach_volume_multiplier: float = 1.0
    conversion_rate_lift_pct: float = 0.0
    avg_deal_size_lift_pct: float = 0.0

# AI Copilot schemas
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str
    history: Optional[List[ChatMessage]] = Field(default_factory=list)

class ActionApprovalRequest(BaseModel):
    action_type: str # "create_task", "update_deal_stage", "record_payment"
    action_payload: Dict[str, Any]
    approved_by: str = "MANAGER"
