from typing import Dict, Any, List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.operational_models import OperationalPayment, OperationalAuditLog
from app.services.kpi_service import KPIService

class PaymentService:
    @classmethod
    def get_collection_overview(cls, session: Session) -> Dict[str, Any]:
        """
        Returns full financial collection status:
        Confirmed Contractual Value (from deal pipeline) vs Invoiced vs Cash Received.
        """
        kpi = KPIService.get_kpi_summary(session)
        confirmed_value_inr = kpi["actuals"]["confirmed_value_inr"] # 2,240,000

        payments = session.query(OperationalPayment).order_by(OperationalPayment.created_at.desc()).all()
        
        invoiced_inr = sum(p.invoice_amount_inr for p in payments)
        collected_inr = sum(p.amount_received_inr for p in payments)
        outstanding_uncollected_inr = max(0.0, invoiced_inr - collected_inr)
        unbilled_confirmed_inr = max(0.0, confirmed_value_inr - invoiced_inr)

        payment_records = [
            {
                "payment_id": p.id,
                "opportunity_id": p.opportunity_id,
                "brand_id": p.brand_id,
                "brand_name": p.brand_name,
                "invoice_number": p.invoice_number,
                "invoice_amount_inr": p.invoice_amount_inr,
                "amount_received_inr": p.amount_received_inr,
                "payment_status": p.payment_status,
                "payment_date": p.payment_date,
                "receipt_reference": p.receipt_reference,
                "logged_by": p.logged_by,
                "created_at": p.created_at.isoformat() if p.created_at else None
            }
            for p in payments
        ]

        return {
            "summary": {
                "total_confirmed_partnership_value_inr": confirmed_value_inr,
                "total_invoiced_inr": invoiced_inr,
                "total_cash_collected_inr": collected_inr,
                "outstanding_invoiced_balance_inr": outstanding_uncollected_inr,
                "unbilled_confirmed_value_inr": unbilled_confirmed_inr,
                "collection_efficiency_pct": round((collected_inr / invoiced_inr * 100), 1) if invoiced_inr > 0 else 0.0,
                "historical_data_note": "Historical source records contain zero bank receipts; collections are tracked strictly in this operational ledger."
            },
            "records": payment_records
        }

    @classmethod
    def record_payment(
        cls,
        session: Session,
        opportunity_id: str,
        brand_id: str,
        brand_name: str,
        invoice_number: str,
        invoice_amount_inr: float,
        amount_received_inr: float = 0.0,
        payment_status: str = "invoiced",
        payment_date: Optional[str] = None,
        receipt_reference: Optional[str] = None,
        logged_by: str = "MANAGER"
    ) -> Dict[str, Any]:
        """
        Logs a new operational invoice or payment receipt.
        """
        valid_statuses = ["invoiced", "partially_paid", "fully_paid", "overdue"]
        if payment_status not in valid_statuses:
            raise ValueError(f"Invalid payment status. Must be one of {valid_statuses}")

        from app.models.operational_models import generate_uuid
        payment_id = generate_uuid()
        payment = OperationalPayment(
            id=payment_id,
            opportunity_id=opportunity_id,
            brand_id=brand_id,
            brand_name=brand_name,
            invoice_number=invoice_number,
            invoice_amount_inr=invoice_amount_inr,
            amount_received_inr=amount_received_inr,
            payment_status=payment_status,
            payment_date=payment_date or datetime.utcnow().strftime("%Y-%m-%d"),
            receipt_reference=receipt_reference,
            logged_by=logged_by
        )
        session.add(payment)

        # Audit log
        session.add(OperationalAuditLog(
            id=generate_uuid(),
            entity_type="payment",
            entity_id=payment_id,
            action="record_payment",
            details={
                "brand_name": brand_name,
                "invoice_number": invoice_number,
                "amount_received_inr": amount_received_inr,
                "payment_status": payment_status
            },
            performed_by=logged_by
        ))
        session.commit()

        return {
            "status": "success",
            "payment_id": payment.id,
            "message": f"Payment record {invoice_number} for {brand_name} logged successfully."
        }

    @classmethod
    def update_payment(
        cls,
        session: Session,
        payment_id: str,
        amount_received_inr: float,
        payment_status: str,
        receipt_reference: Optional[str] = None,
        payment_date: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Updates an existing operational payment record (e.g. recording advance receipt or final balance).
        """
        payment = session.query(OperationalPayment).filter_by(id=payment_id).first()
        if not payment:
            raise ValueError(f"Payment with ID {payment_id} not found.")

        payment.amount_received_inr = amount_received_inr
        payment.payment_status = payment_status
        if receipt_reference:
            payment.receipt_reference = receipt_reference
        if payment_date:
            payment.payment_date = payment_date
        elif payment_status in ["fully_paid", "partially_paid"] and not payment.payment_date:
            payment.payment_date = datetime.utcnow().strftime("%Y-%m-%d")

        session.commit()
        return {
            "status": "success",
            "message": f"Payment record {payment.invoice_number} for {payment.brand_name} updated successfully."
        }

    @classmethod
    def get_confirmed_sponsors(cls, session: Session) -> List[Dict[str, Any]]:
        """
        Returns all confirmed festival sponsor deals and their current billing status.
        """
        opp_states = KPIService.get_latest_opportunity_states(session)
        confirmed = [o for o in opp_states.values() if o["stage"] == "partner_confirmed"]
        
        payments = session.query(OperationalPayment).all()
        invoiced_brands = {p.brand_id: p for p in payments}

        res = []
        for c in confirmed:
            p = invoiced_brands.get(c["brand_id"])
            res.append({
                "brand_id": c["brand_id"],
                "brand_name": c["brand_name"],
                "opportunity_id": c["opportunity_id"],
                "confirmed_value_inr": c["confirmed_value_inr"],
                "is_invoiced": p is not None,
                "payment_status": p.payment_status if p else "uninvoiced",
                "invoiced_amount": p.invoice_amount_inr if p else 0.0,
                "amount_received": p.amount_received_inr if p else 0.0,
                "payment_id": p.id if p else None,
                "invoice_number": p.invoice_number if p else None
            })
        
        # Sort uninvoiced first, then alphabetical
        res.sort(key=lambda x: (x["is_invoiced"], x["brand_name"]))
        return res
