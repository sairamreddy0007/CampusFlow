from app.extensions import db
from app.models.user import utcnow


class RequestStatusHistory(db.Model):
    __tablename__ = "request_status_history"
    __table_args__ = (
        db.Index("idx_rsh_request_created", "request_id", "created_at"),
    )

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(
        db.Integer, db.ForeignKey("requests.id", ondelete="CASCADE"), nullable=False
    )
    old_status = db.Column(db.String(30), nullable=True)
    new_status = db.Column(db.String(30), nullable=False)
    changed_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    note = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    request = db.relationship("CampusRequest", back_populates="status_history")
    actor = db.relationship("User")

    def to_dict(self):
        return {
            "id": self.id,
            "request_id": self.request_id,
            "old_status": self.old_status,
            "new_status": self.new_status,
            "changed_by": self.changed_by,
            "changed_by_name": self.actor.full_name if self.actor else None,
            "note": self.note,
            "created_at": self.created_at.isoformat() + "Z",
        }


class Comment(db.Model):
    __tablename__ = "comments"
    __table_args__ = (db.Index("idx_comments_req", "request_id", "created_at"),)

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(
        db.Integer, db.ForeignKey("requests.id", ondelete="CASCADE"), nullable=False
    )
    author_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    body = db.Column(db.Text, nullable=False)
    is_internal = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    request = db.relationship("CampusRequest", back_populates="comments")
    author = db.relationship("User")

    def to_dict(self):
        return {
            "id": self.id,
            "request_id": self.request_id,
            "author_id": self.author_id,
            "author_name": self.author.full_name if self.author else None,
            "author_role": self.author.role if self.author else None,
            "body": self.body,
            "is_internal": self.is_internal,
            "created_at": self.created_at.isoformat() + "Z",
        }


class EscalationHistory(db.Model):
    __tablename__ = "escalation_history"
    __table_args__ = (db.Index("idx_esc_req", "request_id", "created_at"),)

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(
        db.Integer, db.ForeignKey("requests.id", ondelete="CASCADE"), nullable=False
    )
    from_level = db.Column(db.Integer, nullable=False)
    to_level = db.Column(db.Integer, nullable=False)
    reason = db.Column(db.String(255), nullable=False)
    triggered_by = db.Column(db.String(50), nullable=False, default="SLA_WATCHER")
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    request = db.relationship("CampusRequest", back_populates="escalations")

    def to_dict(self):
        return {
            "id": self.id,
            "request_id": self.request_id,
            "tracking_code": self.request.tracking_code if self.request else None,
            "request_title": self.request.title if self.request else None,
            "request_status": self.request.status if self.request else None,
            "priority": self.request.priority if self.request else None,
            "from_level": self.from_level,
            "to_level": self.to_level,
            "reason": self.reason,
            "triggered_by": self.triggered_by,
            "created_at": self.created_at.isoformat() + "Z",
        }


class Notification(db.Model):
    __tablename__ = "notifications"
    __table_args__ = (
        db.Index("idx_notif_user_read", "user_id", "is_read", "created_at"),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    request_id = db.Column(
        db.Integer, db.ForeignKey("requests.id", ondelete="SET NULL"), nullable=True
    )
    title = db.Column(db.String(150), nullable=False)
    message = db.Column(db.Text, nullable=False)
    notif_type = db.Column(
        db.Enum(
            "status",
            "assignment",
            "escalation",
            "appeal",
            "comment",
            name="notif_type_enum",
        ),
        nullable=False,
        default="status",
    )
    is_read = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "request_id": self.request_id,
            "title": self.title,
            "message": self.message,
            "notif_type": self.notif_type,
            "is_read": self.is_read,
            "created_at": self.created_at.isoformat() + "Z",
        }
