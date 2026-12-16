from app.extensions import db
from app.models.user import utcnow


class RequestCategory(db.Model):
    __tablename__ = "request_categories"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    slug = db.Column(db.String(60), unique=True, nullable=False)
    default_department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id", ondelete="SET NULL"), nullable=True
    )
    default_sla_hours = db.Column(db.Integer, nullable=False, default=48)
    requires_attachment = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    default_department = db.relationship("Department")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "default_department_id": self.default_department_id,
            "default_department_name": (
                self.default_department.name if self.default_department else None
            ),
            "default_sla_hours": self.default_sla_hours,
            "requires_attachment": self.requires_attachment,
        }


class CampusRequest(db.Model):
    __tablename__ = "requests"
    __table_args__ = (
        db.Index("idx_req_student_status", "student_id", "status"),
        db.Index("idx_req_status_priority", "status", "priority"),
        db.Index("idx_req_sla_overdue", "sla_deadline", "is_overdue"),
        db.Index("idx_req_created", "created_at"),
    )

    id = db.Column(db.Integer, primary_key=True)
    tracking_code = db.Column(db.String(30), unique=True, nullable=False)
    student_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    category_id = db.Column(
        db.Integer,
        db.ForeignKey("request_categories.id", ondelete="RESTRICT"),
        nullable=False,
    )
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id", ondelete="SET NULL"), nullable=True
    )
    assigned_staff_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    title = db.Column(db.String(180), nullable=False)
    description = db.Column(db.Text, nullable=False)
    location_detail = db.Column(db.String(150), nullable=True)
    attachment_path = db.Column(db.String(255), nullable=True)
    attachment_name = db.Column(db.String(255), nullable=True)

    status = db.Column(
        db.Enum(
            "Submitted",
            "Under Review",
            "Assigned",
            "In Progress",
            "Approved",
            "Rejected",
            "Resolved",
            name="request_status_enum",
        ),
        nullable=False,
        default="Submitted",
    )
    priority = db.Column(
        db.Enum("Low", "Medium", "High", "Critical", name="request_priority_enum"),
        nullable=False,
        default="Medium",
    )
    priority_reason = db.Column(db.String(255), nullable=False)

    sla_deadline = db.Column(db.DateTime, nullable=False)
    is_overdue = db.Column(db.Boolean, nullable=False, default=False)
    escalation_level = db.Column(db.Integer, nullable=False, default=0)

    rejection_reason = db.Column(db.Text, nullable=True)
    appeal_count = db.Column(db.Integer, nullable=False, default=0)
    resolved_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow, onupdate=utcnow
    )

    student = db.relationship("User", foreign_keys=[student_id])
    assigned_staff = db.relationship("User", foreign_keys=[assigned_staff_id])
    category = db.relationship("RequestCategory")
    department = db.relationship("Department")

    status_history = db.relationship(
        "RequestStatusHistory",
        back_populates="request",
        order_by="RequestStatusHistory.created_at.asc()",
        cascade="all, delete-orphan",
    )
    assignments = db.relationship(
        "RequestAssignment",
        back_populates="request",
        order_by="RequestAssignment.assigned_at.desc()",
        cascade="all, delete-orphan",
    )
    comments = db.relationship(
        "Comment",
        back_populates="request",
        order_by="Comment.created_at.asc()",
        cascade="all, delete-orphan",
    )
    escalations = db.relationship(
        "EscalationHistory",
        back_populates="request",
        order_by="EscalationHistory.created_at.desc()",
        cascade="all, delete-orphan",
    )

    def to_dict(self):
        return {
            "id": self.id,
            "tracking_code": self.tracking_code,
            "student_id": self.student_id,
            "student_name": self.student.full_name if self.student else None,
            "student_email": self.student.email if self.student else None,
            "student_roll": self.student.roll_number if self.student else None,
            "category_id": self.category_id,
            "category_name": self.category.name if self.category else None,
            "department_id": self.department_id,
            "department_name": self.department.name if self.department else None,
            "assigned_staff_id": self.assigned_staff_id,
            "assigned_staff_name": (
                self.assigned_staff.full_name if self.assigned_staff else None
            ),
            "title": self.title,
            "description": self.description,
            "location_detail": self.location_detail,
            "attachment_name": self.attachment_name,
            "status": self.status,
            "priority": self.priority,
            "priority_reason": self.priority_reason,
            "sla_deadline": self.sla_deadline.isoformat() + "Z",
            "is_overdue": self.is_overdue,
            "escalation_level": self.escalation_level,
            "rejection_reason": self.rejection_reason,
            "appeal_count": self.appeal_count,
            "resolved_at": (
                self.resolved_at.isoformat() + "Z" if self.resolved_at else None
            ),
            "created_at": self.created_at.isoformat() + "Z",
            "updated_at": self.updated_at.isoformat() + "Z",
        }


class RequestAssignment(db.Model):
    __tablename__ = "request_assignments"
    __table_args__ = (db.Index("idx_assign_staff_active", "staff_id", "is_active"),)

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(
        db.Integer, db.ForeignKey("requests.id", ondelete="CASCADE"), nullable=False
    )
    department_id = db.Column(
        db.Integer,
        db.ForeignKey("departments.id", ondelete="RESTRICT"),
        nullable=False,
    )
    staff_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    assigned_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    assigned_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    request = db.relationship("CampusRequest", back_populates="assignments")
    department = db.relationship("Department")
    staff = db.relationship("User", foreign_keys=[staff_id])
    assigner = db.relationship("User", foreign_keys=[assigned_by])
