from collections import defaultdict
from flask import Blueprint, jsonify
from app.models.request import CampusRequest, RequestCategory
from app.models.user import Department
from app.services.catalog_bootstrap import ensure_default_catalog
from app.services.escalation_service import run_sla_escalation_check
from app.utils.decorators import role_required

analytics_bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")


@analytics_bp.get("/overview")
@role_required("admin")
def analytics_overview():
    ensure_default_catalog()
    run_sla_escalation_check(triggered_by="AUTO_ON_ANALYTICS")

    all_requests = CampusRequest.query.all()
    total = len(all_requests)
    resolved_list = [r for r in all_requests if r.status == "Resolved"]
    rejected_count = sum(1 for r in all_requests if r.status == "Rejected")
    overdue_count = sum(1 for r in all_requests if r.is_overdue)
    pending_count = sum(
        1 for r in all_requests if r.status not in ("Resolved", "Rejected")
    )

    resolution_hours = [
        (r.resolved_at - r.created_at).total_seconds() / 3600.0
        for r in resolved_list
        if r.resolved_at and r.created_at
    ]
    avg_resolution_hours = (
        round(sum(resolution_hours) / len(resolution_hours), 1)
        if resolution_hours
        else 0.0
    )

    # Requests by category (all categories included even with 0 count)
    cat_counts = defaultdict(int)
    for r in all_requests:
        if r.category:
            cat_counts[r.category.name] += 1

    categories = RequestCategory.query.order_by(RequestCategory.id.asc()).all()
    by_category = [
        {"category": c.name, "count": cat_counts[c.name]} for c in categories
    ]

    # Monthly request trends
    month_buckets = defaultdict(lambda: {"total": 0, "resolved": 0})
    for r in all_requests:
        month_key = r.created_at.strftime("%Y-%m")
        month_buckets[month_key]["total"] += 1
        if r.status == "Resolved":
            month_buckets[month_key]["resolved"] += 1

    monthly_trends = [
        {"month": m, "total": vals["total"], "resolved": vals["resolved"]}
        for m, vals in sorted(month_buckets.items())
    ]

    # Department-wise performance
    dept_stats = defaultdict(lambda: {"assigned": 0, "resolved": 0, "overdue": 0})
    for r in all_requests:
        if r.department:
            bucket = dept_stats[r.department.name]
            bucket["assigned"] += 1
            if r.status == "Resolved":
                bucket["resolved"] += 1
            if r.is_overdue:
                bucket["overdue"] += 1

    departments = Department.query.order_by(Department.name.asc()).all()
    department_performance = [
        {
            "department": d.name,
            "assigned": dept_stats[d.name]["assigned"],
            "resolved": dept_stats[d.name]["resolved"],
            "overdue": dept_stats[d.name]["overdue"],
        }
        for d in departments
    ]

    return (
        jsonify(
            {
                "kpis": {
                    "total_requests": total,
                    "pending_requests": pending_count,
                    "resolved_requests": len(resolved_list),
                    "rejected_requests": rejected_count,
                    "overdue_requests": overdue_count,
                    "avg_resolution_hours": avg_resolution_hours,
                },
                "by_category": by_category,
                "monthly_trends": monthly_trends,
                "department_performance": department_performance,
            }
        ),
        200,
    )
