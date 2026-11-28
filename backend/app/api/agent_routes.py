from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.schemas import ChatRequest, ActionApprovalRequest
from app.agent.orchestrator import AgentOrchestrator
from app.services.task_service import TaskService
from app.services.opportunity_service import OpportunityService

agent_router = APIRouter()

@agent_router.post("/chat")
def chat_with_agent(
    req: ChatRequest,
    db: Session = Depends(get_db)
):
    history_dicts = [{"role": m.role, "content": m.content} for m in req.history] if req.history else []
    return AgentOrchestrator.run_turn(
        user_message=req.message,
        history=history_dicts,
        session=db
    )

@agent_router.post("/approve-action")
def approve_action(
    req: ActionApprovalRequest,
    db: Session = Depends(get_db)
):
    action_type = req.action_type
    payload = req.action_payload
    
    if action_type == "create_task":
        res = TaskService.create_task(
            db,
            title=payload.get("title", "Follow-up Task"),
            description=payload.get("description"),
            brand_id=payload.get("brand_id"),
            brand_name=payload.get("brand_name"),
            opportunity_id=payload.get("opportunity_id"),
            assigned_to=payload.get("assigned_to", "Riya Kapoor"),
            due_date=payload.get("due_date", "2025-04-10"),
            priority=payload.get("priority", "medium"),
            created_by=f"AI_APPROVED_BY_{req.approved_by}",
            ai_recommendation_reason=payload.get("reason")
        )
        return {"status": "success", "executed_action": action_type, "result": res}
    
    elif action_type == "update_deal_stage":
        res = OpportunityService.update_opportunity_stage(
            db,
            opportunity_id=payload["opportunity_id"],
            new_stage=payload["new_stage"],
            updated_by=req.approved_by,
            notes=payload.get("notes")
        )
        return {"status": "success", "executed_action": action_type, "result": res}

    else:
        raise HTTPException(status_code=400, detail=f"Unsupported action type: {action_type}")
