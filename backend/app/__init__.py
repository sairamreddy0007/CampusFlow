import os
from flask import Flask, jsonify
from sqlalchemy import text
from app.config import Config
from app.extensions import cors, db, jwt


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    @jwt.unauthorized_loader
    def missing_token_callback(reason):
        return jsonify({"error": f"Authorization required: {reason}"}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(reason):
        return jsonify({"error": f"Invalid authentication token: {reason}"}), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"error": "Session expired. Please sign in again."}), 401

    @app.errorhandler(413)
    def file_too_large(_err):
        return jsonify({"error": "Uploaded file exceeds the 5 MB size limit."}), 413

    # Import models so SQLAlchemy registers metadata cleanly
    from app import models  # noqa: F401
    from app.routes.auth_routes import auth_bp
    from app.routes.request_routes import request_bp
    from app.routes.admin_routes import admin_bp
    from app.routes.staff_routes import staff_bp
    from app.routes.analytics_routes import analytics_bp
    from app.routes.notification_routes import notification_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(request_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(staff_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(notification_bp)

    @app.get("/api/health")
    def health_check():
        try:
            db.session.execute(text("SELECT 1"))
            return jsonify({"status": "ok", "database": "connected"}), 200
        except Exception as exc:
            return jsonify({"status": "error", "database": str(exc)}), 500

    return app
