"""HealthMitra Scan – Report Text Extractor Service"""
import os
import logging
from typing import Optional
import pdfplumber
from PIL import Image
from pdf2image import convert_from_path
import pytesseract

logger = logging.getLogger(__name__)

# Configure Tesseract path if available from config
try:
    from config import TESSERACT_CMD
    if os.path.exists(TESSERACT_CMD):
        pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD
except ImportError:
    pass

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

def extract_report_text(file_path: str) -> str:
    """
    Extracts text from PDF or Image files using digital extraction and OCR.
    """
    # 1. Validation
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
    
    file_size = os.path.getsize(file_path)
    if file_size > MAX_FILE_SIZE:
        raise ValueError("File size exceeds 10MB limit.")

    ext = os.path.splitext(file_path)[1].lower()
    
    if ext == ".pdf":
        return _extract_pdf_full(file_path)
    elif ext in [".jpg", ".jpeg", ".png"]:
        return _extract_image_ocr(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}")

def _extract_pdf_full(file_path: str) -> str:
    """
    Combines digital text extraction and OCR for PDFs.
    """
    digital_text = ""
    ocr_text = ""

    # A. Digital extraction
    try:
        with pdfplumber.open(file_path) as pdf:
            pages = []
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    pages.append(text)
            digital_text = "\n\n".join(pages)
    except Exception as e:
        logger.warning(f"Digital PDF extraction failed: {e}")

    # B. OCR extraction (Always run for robustness)
    try:
        images = convert_from_path(file_path)
        all_ocr_pages = []
        for img in images:
            # Convert to RGB to ensure compatibility
            text = pytesseract.image_to_string(img.convert("RGB"), lang="eng+hin")
            all_ocr_pages.append(text.strip())
        ocr_text = "\n\n".join(all_ocr_pages)
    except Exception as e:
        logger.error(f"PDF OCR failed: {e}")
        if not digital_text:
            raise RuntimeError(f"Failed to extract text from PDF: {e}")

    # Combine both results
    combined_text = f"{digital_text}\n\n[OCR START]\n\n{ocr_text}"
    return combined_text.strip()

def _extract_image_ocr(file_path: str) -> str:
    """
    Extracts text from image using OCR.
    """
    try:
        with Image.open(file_path) as img:
            # Convert to RGB
            rgb_img = img.convert("RGB")
            text = pytesseract.image_to_string(rgb_img, lang="eng+hin")
            if not text.strip():
                # Try English only if combined fails or returns empty
                text = pytesseract.image_to_string(rgb_img, lang="eng")
            
            if not text.strip():
                logger.warning("OCR returned empty text for image.")
            
            return text.strip()
    except Exception as e:
        logger.error(f"Image OCR failed: {e}")
        raise RuntimeError(f"Failed to extract text from image: {e}")
