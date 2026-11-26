import io
from PIL import Image, ImageDraw
from fastapi.testclient import TestClient
from main import app
from forensics.ela import compute_ela
from forensics.metadata import analyze_metadata
from forensics.ocr import analyze_text_ocr

client = TestClient(app)

def create_sample_image(text="John Doe Bachelor of Science"):
    img = Image.new('RGB', (400, 200), color=(255, 255, 255))
    d = ImageDraw.Draw(img)
    d.text((20, 20), text, fill=(0, 0, 0))
    d.rectangle([10, 10, 390, 190], outline=(0, 50, 150), width=3)
    buffer = io.BytesIO()
    img.save(buffer, format='JPEG', quality=95)
    return buffer.getvalue()

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ONLINE"
    assert "capabilities" in data

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "HEALTHY"

def test_ela_computation():
    img_bytes = create_sample_image()
    ela_res = compute_ela(img_bytes)
    assert "mean_error" in ela_res
    assert "anomaly_detected" in ela_res
    assert isinstance(ela_res["anomaly_detected"], bool)

def test_metadata_analysis():
    img_bytes = create_sample_image()
    meta_res = analyze_metadata(img_bytes, "certificate.jpg")
    assert "has_editing_artifacts" in meta_res
    assert meta_res["has_editing_artifacts"] is False

def test_analyze_endpoint():
    img_bytes = create_sample_image()
    response = client.post(
        "/analyze",
        files={"file": ("certificate.jpg", img_bytes, "image/jpeg")},
        data={
            "expectedStudentName": "John Doe",
            "expectedDegree": "Bachelor of Science",
            "expectedCgpa": "9.5"
        }
    )
    assert response.status_code == 200
    res_data = response.json()
    assert "overallRisk" in res_data
    assert "riskScore" in res_data
    assert "indicators" in res_data
    assert len(res_data["indicators"]) == 3
    print("\n[AI Test Passed] Overall Risk:", res_data["overallRisk"], "| Score:", res_data["riskScore"])

if __name__ == "__main__":
    test_root_endpoint()
    test_health_endpoint()
    test_ela_computation()
    test_metadata_analysis()
    test_analyze_endpoint()
    print("All AI Forensics unit tests passed successfully!")
