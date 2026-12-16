from app.extensions import db
from app.models.audit import EscalationHistory
from app.models.request import CampusRequest
from app.models.user import utcnow
from app.services.notification_service import notify_admins


def run_sla_escalation_check(triggered_by: str = "SLA_WATCHER") -> dict:
    """
    Scan active requests whose SLA deadline has passed and record escalations.
    Level 1: Newly overdue (> SLA deadline).
    Level 2: Severely overdue (> 24 hours past SLA deadline).
    """
    now = utcnow()
    active_overdue = CampusRequest.query.filter(
        CampusRequest.status.notin_(["Resolved", "Rejected"]),
        CampusRequest.sla_deadline < now,
    ).all()

    escalated_ids = []
    for req in active_overdue:
        hours_overdue = (now - req.sla_deadline).total_seconds() / 3600.0
        target_level = 2 if hours_overdue >= 24 else 1

        if not req.is_overdue or req.escalation_level < target_level:
            prev_level = req.escalation_level
            req.is_overdue = True
            req.escalation_level = target_level

            reason = (
                f"SLA deadline ({req.sla_deadline.strftime('%Y-%m-%d %H:%M UTC')}) "
                f"exceeded by {hours_overdue:.1f} hours while status was '{req.status}'."
            )
            db.session.add(
                EscalationHistory(
                    request_id=req.id,
                    from_level=prev_level,
                    to_level=target_level,
                    reason=reason,
                    triggered_by=triggered_by,
                )
            )
            notify_admins(
                request_id=req.id,
                title=f"SLA Escalation (Lv.{target_level}): {req.tracking_code}",
                message=f"'{req.title}' is overdue by {hours_overdue:.1f}h and requires attention.",
                notif_type="escalation",
            )
            escalated_ids.append(req.id)

    if escalated_ids:
        db.session.commit()

    return {
        "checked_count": len(active_overdue),
        "escalated_count": len(escalated_ids),
        "escalated_request_ids": escalated_ids,
    }
