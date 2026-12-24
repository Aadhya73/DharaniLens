
from pathlib import Path
import pytesseract
from PIL import Image


def extract_text(file_path: Path):

    extension = file_path.suffix.lower()

    if extension not in [".jpg", ".jpeg", ".png"]:
        return "PDF OCR will be implemented in a future version."

    try:
        image = Image.open(file_path)
        text = pytesseract.image_to_string(image)

        if not text.strip():
            return "No readable text detected."

        return text

    except Exception as error:
        return f"OCR processing failed: {str(error)}"
