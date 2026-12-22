"""Local offline curriculum file ingestion (PDF, DOCX, TXT, MD).

Implements RON_DEVELOPER_GUIDE Sec. 8:
- Strict file-type & size validation (treats uploads as untrusted).
- Page-preserving extraction for PDFs and structured extraction for DOCX/TXT.
- Semantic Arabic-safe chunking with overlap.
"""

from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
import re

from docx import Document as DocxDocument
from pypdf import PdfReader


ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}
MAX_UPLOAD_BYTES = 15 * 1024 * 1024  # 15 MB


class IngestionError(ValueError):
    """Raised when an uploaded curriculum file cannot be validated or extracted."""


@dataclass
class ExtractedChunk:
    page_number: int
    content: str


@dataclass
class ExtractionResult:
    file_type: str
    pages_processed: int
    chunks: list[ExtractedChunk]


def _clean_text(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _chunk_page_text(text: str, max_chars: int = 580, overlap_chars: int = 80) -> list[str]:
    cleaned = _clean_text(text)
    if len(cleaned) < 20:
        return []

    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", cleaned) if len(p.strip()) >= 15]
    if not paragraphs:
        paragraphs = [cleaned]

    chunks: list[str] = []
    current = ""

    for para in paragraphs:
        if len(para) > max_chars:
            # Flush current buffer first
            if current:
                chunks.append(current.strip())
                current = ""
            # Split long paragraph by sentence boundaries
            sentences = re.split(r"(?<=[.!؟\n])\s+", para)
            buf = ""
            for sent in sentences:
                sent = sent.strip()
                if not sent:
                    continue
                if len(buf) + len(sent) + 1 <= max_chars:
                    buf = f"{buf} {sent}".strip()
                else:
                    if buf:
                        chunks.append(buf)
                    # Hard-wrap very long single sentence if needed
                    if len(sent) > max_chars:
                        for i in range(0, len(sent), max_chars - overlap_chars):
                            piece = sent[i : i + max_chars].strip()
                            if len(piece) >= 20:
                                chunks.append(piece)
                        buf = ""
                    else:
                        buf = sent
            if buf and len(buf) >= 20:
                chunks.append(buf)
        else:
            if len(current) + len(para) + 2 <= max_chars:
                current = f"{current}\n\n{para}".strip()
            else:
                if current:
                    chunks.append(current.strip())
                current = para

    if current and len(current) >= 20:
        chunks.append(current.strip())

    return chunks


def extract_curriculum_file(filename: str, raw_bytes: bytes) -> ExtractionResult:
    if not filename:
        raise IngestionError("اسم الملف غير صالح.")

    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise IngestionError(
            f"صيغة الملف ({ext or 'غير معروفة'}) غير مدعومة. الصيغ المدعومة: PDF, DOCX, TXT, MD."
        )

    if not raw_bytes:
        raise IngestionError("الملف فارغ ولا يحتوي على بيانات.")

    if len(raw_bytes) > MAX_UPLOAD_BYTES:
        raise IngestionError("حجم الملف يتجاوز الحد الأقصى المسموح به (15 ميجابايت).")

    extracted_chunks: list[ExtractedChunk] = []
    pages_processed = 1

    if ext == ".pdf":
        try:
            reader = PdfReader(BytesIO(raw_bytes))
        except Exception as exc:
            raise IngestionError("تعذر قراءة ملف PDF. تأكد أنه ملف PDF سليم وغير مشفر.") from exc

        pages_processed = len(reader.pages)
        if pages_processed == 0:
            raise IngestionError("ملف PDF لا يحتوي على أي صفحات.")

        for page_idx, page in enumerate(reader.pages, start=1):
            page_text = page.extract_text() or ""
            for piece in _chunk_page_text(page_text):
                extracted_chunks.append(ExtractedChunk(page_number=page_idx, content=piece))

        if not extracted_chunks:
            raise IngestionError(
                "لم يتم العثور على نص قابل للاستخراج داخل ملف PDF. "
                "قد يكون الملف مصوّراً (Scanned PDF) ويحتاج إلى OCR أو نسخة نصية."
            )

    elif ext == ".docx":
        try:
            doc = DocxDocument(BytesIO(raw_bytes))
        except Exception as exc:
            raise IngestionError("تعذر قراءة ملف Word (.docx). تأكد أنه ملف سليم.") from exc

        blocks: list[str] = []
        for p in doc.paragraphs:
            if p.text.strip():
                blocks.append(p.text.strip())
        for table in doc.tables:
            for row in table.rows:
                row_text = " — ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    blocks.append(row_text)

        full_text = "\n\n".join(blocks)
        pieces = _chunk_page_text(full_text)
        pages_processed = max(1, (len(pieces) + 2) // 3)
        for idx, piece in enumerate(pieces):
            est_page = (idx // 3) + 1
            extracted_chunks.append(ExtractedChunk(page_number=est_page, content=piece))

        if not extracted_chunks:
            raise IngestionError("ملف Word لا يحتوي على نص تعليمي كافٍ للاستخراج.")

    else:  # .txt or .md
        decoded = None
        for enc in ("utf-8-sig", "utf-8", "cp1256", "latin-1"):
            try:
                decoded = raw_bytes.decode(enc)
                break
            except UnicodeDecodeError:
                continue
        if not decoded:
            raise IngestionError("تعذر فك ترميز الملف النصي. يرجى حفظه بترميز UTF-8.")

        pieces = _chunk_page_text(decoded)
        pages_processed = max(1, (len(pieces) + 2) // 3)
        for idx, piece in enumerate(pieces):
            est_page = (idx // 3) + 1
            extracted_chunks.append(ExtractedChunk(page_number=est_page, content=piece))

        if not extracted_chunks:
            raise IngestionError("الملف النصي قصير جداً أو فارغ (أقل من 20 حرفاً).")

    return ExtractionResult(
        file_type=ext.lstrip("."),
        pages_processed=pages_processed,
        chunks=extracted_chunks,
    )
