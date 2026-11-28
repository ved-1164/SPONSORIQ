from datetime import datetime
import uuid
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, JSON
from app.database import Base

# ==========================================
# LAYER 3: OPERATIONAL APPLICATION TABLES
# Mutable tables for execution, tasks, payments, overrides
# ==========================================

def generate_uuid():
    return str(uuid.uuid4())

class OperationalTask(Base):
    __tablename__ = "operational_tasks"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    brand_id = Column(String, nullable=True, index=True)
    brand_name = Column(String, nullable=True)
    opportunity_id = Column(String, nullable=True, index=True)
    campaign_id = Column(String, nullable=True)
    assigned_to = Column(String, nullable=False)
    due_date = Column(String, nullable=False) # ISO YYYY-MM-DD
    priority = Column(String, nullable=False, default="medium") # low, medium, high, urgent
    status = Column(String, nullable=False, default="pending") # pending, in_progress, completed, blocked
    created_by = Column(String, nullable=False, default="MANAGER") # e.g. "AI_APPROVED" or "MANAGER"
    ai_recommendation_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class OperationalNote(Base):
    __tablename__ = "operational_notes"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    brand_id = Column(String, nullable=False, index=True)
    opportunity_id = Column(String, nullable=True)
    author_name = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class OperationalOpportunityOverride(Base):
    """
    Allows the user to drag-and-drop or update an opportunity stage
    in the operational Kanban pipeline without altering historical source snapshots.
    """
    __tablename__ = "operational_opportunity_overrides"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    opportunity_id = Column(String, nullable=False, unique=True, index=True)
    new_stage = Column(String, nullable=False)
    new_proposed_value_inr = Column(Float, nullable=True)
    new_confirmed_value_inr = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    updated_by = Column(String, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class OperationalPayment(Base):
    """
    Dedicated table tracking actual invoiced and received cash collections.
    """
    __tablename__ = "operational_payments"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    opportunity_id = Column(String, nullable=False, index=True)
    brand_id = Column(String, nullable=False, index=True)
    brand_name = Column(String, nullable=False)
    invoice_number = Column(String, nullable=False)
    invoice_amount_inr = Column(Float, nullable=False)
    amount_received_inr = Column(Float, nullable=False, default=0.0)
    payment_status = Column(String, nullable=False) # invoiced, partially_paid, fully_paid, overdue
    payment_date = Column(String, nullable=True)
    receipt_reference = Column(String, nullable=True)
    logged_by = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class OperationalAuditLog(Base):
    __tablename__ = "operational_audit_logs"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    entity_type = Column(String, nullable=False)
    entity_id = Column(String, nullable=False)
    action = Column(String, nullable=False)
    details = Column(JSON, nullable=True)
    performed_by = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

class AIConversation(Base):
    __tablename__ = "ai_conversations"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False, default="Growth Analysis Session")
    created_at = Column(DateTime, default=datetime.utcnow)

class AIMessage(Base):
    __tablename__ = "ai_messages"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    conversation_id = Column(String, ForeignKey("ai_conversations.id", ondelete="CASCADE"), nullable=False)
    role = Column(String, nullable=False) # user, assistant, system, tool
    content = Column(Text, nullable=True)
    tool_calls = Column(JSON, nullable=True)
    tool_call_id = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
