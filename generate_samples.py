import os
from PIL import Image, ImageDraw, ImageFont

# Ensure target directories exist
os.makedirs('sample_certificates', exist_ok=True)
os.makedirs('frontend/public/sample_certificates', exist_ok=True)
os.makedirs('frontend/dist/sample_certificates', exist_ok=True)

def create_certificate(filename, student_name, student_id, degree, major, cgpa, is_tampered=False, status_label=None):
    # Standard high-resolution certificate canvas (1000 x 700)
    img = Image.new('RGB', (1000, 700), color='#FFFFFF')
    d = ImageDraw.Draw(img)
    
    # Outer decorative borders (Classic Academic Blue & Gold)
    d.rectangle([15, 15, 985, 685], outline="#0b1b3d", width=8)
    d.rectangle([28, 28, 972, 672], outline="#d4af37", width=3)
    d.rectangle([34, 34, 966, 666], outline="#0b1b3d", width=1)
    
    # Header Banner
    d.text((290, 50), "K L DEEMED TO BE UNIVERSITY", fill="#0b1b3d", font_size=28)
    d.text((220, 85), "(Koneru Lakshmaiah Education Foundation • Accredited by NAAC with A++ Grade)", fill="#555555", font_size=15)
    d.text((275, 110), "Category-1 Deemed to be University • Green Fields, Vaddeswaram, AP", fill="#888888", font_size=13)
    d.text((360, 135), "OFFICIAL DEGREE CONFERRAL", fill="#0b1b3d", font_size=17)
    
    d.line([(80, 165), (920, 165)], fill="#d4af37", width=2)
    
    # Body text
    d.text((120, 195), "This is to certify that the Senate has duly admitted:", fill="#333333", font_size=16)
    
    # Student Name
    d.text((120, 220), student_name.upper(), fill="#0b1b3d", font_size=28)
    d.text((120, 265), f"Registration ID: {student_id}", fill="#666666", font_size=15)
    
    d.text((120, 310), f"To the Degree of {degree}", fill="#111111", font_size=20)
    d.text((120, 350), f"Major: {major}", fill="#333333", font_size=16)
    
    if is_tampered:
        # Visual tampering artifact: altered box with mismatched color & high compression
        d.rectangle([115, 395, 480, 435], fill="#ffebeb", outline="#ff0000", width=1)
        d.text((120, 402), f"Cumulative GPA: {cgpa} [ALTERED / FORGED]", fill="#cc0000", font_size=17)
    else:
        d.text((120, 400), f"Cumulative GPA: {cgpa} / 10.00", fill="#111111", font_size=17)
        
    d.text((120, 450), "Conferred with all rights, privileges, and honors pertaining thereto.", fill="#555555", font_size=14)
    
    if status_label:
        d.rectangle([700, 180, 920, 220], outline="#cc0000", fill="#fff0f0", width=2)
        d.text((715, 192), status_label, fill="#cc0000", font_size=14)
        
    d.line([(100, 560), (900, 560)], fill="#cccccc", width=1)
    
    # Footer signatures & metadata
    d.text((120, 580), "REGISTRAR SIGNATURE", fill="#0b1b3d", font_size=13)
    d.text((120, 600), "K L University Registrar Office (Digital Seal)", fill="#888888", font_size=11)
    
    d.text((620, 580), "BLOCKCHAIN IMMUTABLE DIGEST", fill="#0b1b3d", font_size=13)
    d.text((620, 600), "Smart Contract: 0x5FC8d326...F875707", fill="#888888", font_size=11)
    d.text((620, 620), "Anchored with SHA-256 Protocol", fill="#888888", font_size=11)
    
    # Save to both sample_certificates and public frontend directories
    target_dirs = [
        'sample_certificates',
        'frontend/public/sample_certificates',
        'frontend/dist/sample_certificates'
    ]
    
    for folder in target_dirs:
        filepath = os.path.join(folder, filename)
        if is_tampered:
            # Low quality compression to deliberately produce ELA anomalies
            img.save(filepath, format='JPEG', quality=30)
        else:
            img.save(filepath, format='JPEG', quality=95)
        print(f"Created: {filepath}")

if __name__ == "__main__":
    # 1. Authentic Valid Certificate for Alex Morgan (Matches on-chain CRED-2026-8941)
    create_certificate(
        'valid_certificate.jpg',
        'Alex Morgan',
        'CS-2022-8491',
        'Bachelor of Technology',
        'Computer Science & Engineering',
        '9.42',
        is_tampered=False
    )
    
    # 2. Tampered / Forged Certificate for Alex Morgan (Same ID, altered CGPA & ELA artifacts)
    create_certificate(
        'forged_certificate.jpg',
        'Alex Morgan',
        'CS-2022-8491',
        'Bachelor of Technology',
        'Computer Science & Engineering',
        '10.00',
        is_tampered=True
    )
    
    # 3. Revoked Certificate for Jordan Lee (Matches CRED-2025-4102 on-chain)
    create_certificate(
        'revoked_certificate_jordan.jpg',
        'Jordan Lee',
        'IS-2021-1029',
        'Bachelor of Science',
        'Cybersecurity & Information Assurance',
        '8.76',
        is_tampered=False,
        status_label="RECORD REVOKED"
    )
    
    # 4. Fresh Unissued Certificate for Custom Manual Issuance & Testing
    create_certificate(
        'fresh_unissued_certificate.jpg',
        'Priya Sharma',
        'AI-2022-9901',
        'Bachelor of Technology',
        'Artificial Intelligence & Data Science',
        '9.75',
        is_tampered=False
    )
    
    print("\nAll 4 test JPGs generated successfully in all directories!")
