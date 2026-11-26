from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import uvicorn

from forensics.ela import compute_ela
from forensics.ocr import analyze_text_ocr
from forensics.metadata import analyze_metadata

app = FastAPI(
    title="Academic Credential AI Forensics Service",
    description="Microservice for document forensics, Error Level Analysis (ELA), OCR verification, and metadata auditing",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "service": "AI Document Forensics Engine",
        "status": "ONLINE",
        "capabilities": [
            "Error Level Analysis (ELA)",
            "Tesseract OCR Multi-Field Check",
            "PDF Producer & EXIF Metadata Scrutiny",
            "Spliced Signature Artifact Detection"
        ]
    }

@app.get("/health")
def health():
    return {"status": "HEALTHY", "engine": "Python AI Forensics v1.0"}

@app.post("/analyze")
async def analyze_document(
    file: UploadFile = File(...),
    expectedStudentName: Optional[str] = Form(None),
    expectedDegree: Optional[str] = Form(None),
    expectedCgpa: Optional[str] = Form(None)
):
    file_bytes = await file.read()
    filename = file.filename or "uploaded_certificate.pdf"

    # 1. Error Level Analysis
    ela_res = compute_ela(file_bytes)

    # 2. OCR Text Analysis
    expected_fields = {
        "Student Name": expectedStudentName,
        "Degree": expectedDegree,
        "CGPA": expectedCgpa
    }
    ocr_res = analyze_text_ocr(file_bytes, expected_fields)

    # 3. Metadata Analysis
    meta_res = analyze_metadata(file_bytes, filename)

    # Calculate aggregate risk score
    risk_score = 0
    if ela_res["anomaly_detected"]:
        risk_score += 35
    if ocr_res["has_mismatch"]:
        risk_score += 40
    if meta_res["has_editing_artifacts"]:
        risk_score += 25

    overall_risk = "LOW"
    if risk_score >= 60:
        overall_risk = "HIGH"
    elif risk_score >= 30:
        overall_risk = "MEDIUM"

    indicators = [
        {
            "type": "VISUAL_ANOMALY",
            "title": "Error Level Analysis (ELA) Compression Profile",
            "details": ela_res["details"],
            "confidence": ela_res["confidence"],
            "passed": not ela_res["anomaly_detected"]
        },
        {
            "type": "OCR_MISMATCH",
            "title": "Typography & Field OCR Validation",
            "details": ocr_res["details"],
            "confidence": ocr_res["confidence"],
            "passed": not ocr_res["has_mismatch"]
        },
        {
            "type": "METADATA_TAMPERING",
            "title": "PDF & EXIF Metadata Cleanliness",
            "details": meta_res["details"],
            "confidence": meta_res["confidence"],
            "passed": not meta_res["has_editing_artifacts"]
        }
    ]

    return {
        "overallRisk": overall_risk,
        "riskScore": min(100, max(2, risk_score)),
        "ocrMatchScore": ocr_res["match_score"],
        "extractedTextPreview": ocr_res["extracted_preview"],
        "indicators": indicators,
        "metadataSummary": {
            "pdfProducer": meta_res["pdf_producer"],
            "hasEditingArtifacts": meta_res["has_editing_artifacts"],
            "creationDate": meta_res["creation_date"],
            "modificationDate": meta_res["modification_date"]
        }
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
