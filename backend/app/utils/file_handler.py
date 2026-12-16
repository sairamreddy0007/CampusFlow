import os
import uuid
from werkzeug.utils import secure_filename


def is_allowed_file(filename: str, allowed_extensions: set[str]) -> bool:
    if not filename or "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in allowed_extensions


def save_uploaded_file(file_storage, upload_folder: str, allowed_extensions: set[str]):
    """Validate and save an uploaded file with a UUID prefix to prevent collisions/traversal."""
    if not file_storage or not file_storage.filename:
        return None, None

    original_name = secure_filename(file_storage.filename)
    if not original_name or not is_allowed_file(original_name, allowed_extensions):
        raise ValueError(
            "Unsupported file type. Allowed formats: PDF, PNG, JPG, JPEG, DOCX."
        )

    os.makedirs(upload_folder, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}_{original_name}"
    dest_path = os.path.join(os.path.abspath(upload_folder), stored_name)
    file_storage.save(dest_path)
    return stored_name, original_name


def resolve_safe_upload_path(upload_folder: str, stored_name: str) -> str | None:
    if not stored_name:
        return None
    base = os.path.abspath(upload_folder)
    candidate = os.path.abspath(os.path.join(base, stored_name))
    if not candidate.startswith(base + os.sep):
        return None
    if not os.path.isfile(candidate):
        return None
    return candidate
