from typing import Dict, Any, List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.operational_models import OperationalTask, OperationalAuditLog

class TaskService:
    @classmethod
    def list_tasks(
        cls,
        session: Session,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        assigned_to: Optional[str] = None,
        brand_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Lists operational tasks with optional filtering.
        """
        query = session.query(OperationalTask)
        if status:
            query = query.filter(OperationalTask.status == status)
        if priority:
            query = query.filter(OperationalTask.priority == priority)
        if assigned_to:
            query = query.filter(OperationalTask.assigned_to == assigned_to)
        if brand_id:
            query = query.filter(OperationalTask.brand_id == brand_id)

        tasks = query.order_by(OperationalTask.due_date.asc()).all()
        return [
            {
                "task_id": t.id,
                "title": t.title,
                "description": t.description,
                "brand_id": t.brand_id,
                "brand_name": t.brand_name,
                "opportunity_id": t.opportunity_id,
                "campaign_id": t.campaign_id,
                "assigned_to": t.assigned_to,
                "due_date": t.due_date,
                "priority": t.priority,
                "status": t.status,
                "created_by": t.created_by,
                "ai_recommendation_reason": t.ai_recommendation_reason,
                "created_at": t.created_at.isoformat() if t.created_at else None
            }
            for t in tasks
        ]

    @classmethod
    def create_task(
        cls,
        session: Session,
        title: str,
        description: Optional[str] = None,
        brand_id: Optional[str] = None,
        brand_name: Optional[str] = None,
        opportunity_id: Optional[str] = None,
        campaign_id: Optional[str] = None,
        assigned_to: str = "Riya Kapoor",
        due_date: str = "2025-04-10",
        priority: str = "medium",
        created_by: str = "MANAGER",
        ai_recommendation_reason: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Creates a new task in the operational execution layer.
        """
        from app.models.operational_models import generate_uuid
        task_id = generate_uuid()
        task = OperationalTask(
            id=task_id,
            title=title,
            description=description,
            brand_id=brand_id,
            brand_name=brand_name,
            opportunity_id=opportunity_id,
            campaign_id=campaign_id,
            assigned_to=assigned_to,
            due_date=due_date,
            priority=priority,
            status="pending",
            created_by=created_by,
            ai_recommendation_reason=ai_recommendation_reason
        )
        session.add(task)

        # Audit log
        session.add(OperationalAuditLog(
            id=generate_uuid(),
            entity_type="task",
            entity_id=task_id,
            action="create_task",
            details={"title": title, "assigned_to": assigned_to, "brand_id": brand_id, "created_by": created_by},
            performed_by=created_by
        ))
        session.commit()

        return {
            "status": "success",
            "task_id": task.id,
            "title": task.title,
            "message": f"Task '{title}' successfully created and assigned to {assigned_to}."
        }

    @classmethod
    def update_task_status(
        cls,
        session: Session,
        task_id: str,
        new_status: str,
        updated_by: str = "MANAGER"
    ) -> Dict[str, Any]:
        """
        Updates task completion status (pending, in_progress, completed, blocked).
        """
        valid_statuses = ["pending", "in_progress", "completed", "blocked"]
        if new_status not in valid_statuses:
            raise ValueError(f"Invalid status '{new_status}'. Must be one of {valid_statuses}")

        task = session.query(OperationalTask).filter(OperationalTask.id == task_id).first()
        if not task:
            raise ValueError(f"Task with ID {task_id} not found.")

        old_status = task.status
        task.status = new_status
        task.updated_at = datetime.utcnow()

        # Audit log
        session.add(OperationalAuditLog(
            entity_type="task",
            entity_id=task_id,
            action="update_task_status",
            details={"old_status": old_status, "new_status": new_status},
            performed_by=updated_by
        ))
        session.commit()

        return {
            "status": "success",
            "task_id": task_id,
            "previous_status": old_status,
            "new_status": new_status,
            "message": f"Task '{task.title}' status updated to {new_status}."
        }
