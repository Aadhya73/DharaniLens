
from fastapi import APIRouter, UploadFile, File, HTTPException
from pathlib import Path
import uuid

from app.services.ocr_service import extract_text
from app.services.verification import compare_documents

router = APIRouter(prefix="/api/documents", tags=["Documents"])

STORAGE_DIR = Path(__file__).resolve().parents[1] / "storage"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png"
}


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG and PNG files are allowed."
        )

    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="Empty file.")

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 10 MB.")

    extension = Path(file.filename or "").suffix.lower()

    if extension not in {".pdf", ".jpg", ".jpeg", ".png"}:
        raise HTTPException(status_code=400, detail="Invalid file extension.")

    file_id = str(uuid.uuid4())
    saved_name = f"{file_id}{extension}"
    saved_path = STORAGE_DIR / saved_name

    saved_path.write_bytes(content)

    extracted_text = extract_text(saved_path)

    return {
        "id": file_id,
        "filename": file.filename,
        "stored_as": saved_name,
        "message": "Document uploaded successfully.",
        "extracted_text": extracted_text
    }


@router.post("/compare")
def compare_records(records: dict):

    result = compare_documents(records)

    return result
