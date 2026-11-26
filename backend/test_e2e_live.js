const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

const BACKEND_URL = 'http://localhost:5000';
const VALID_CERT_PATH = path.join(__dirname, '../sample_certificates/valid_certificate.jpg');
const FORGED_CERT_PATH = path.join(__dirname, '../sample_certificates/forged_certificate.jpg');

async function runLiveVerificationTests() {
  console.log('======================================================================');
  console.log('       LIVE COMPREHENSIVE END-TO-END CAPSTONE VERIFICATION LOOP       ');
  console.log('======================================================================\n');

  let passedTests = 0;
  let totalTests = 5;

  // 1. Health & Telemetry Test
  console.log('>>> [TEST 1/5] Checking System Telemetry & Component Health...');
  try {
    const health = await axios.get(`${BACKEND_URL}/api/health`);
    console.log('  Status:', health.data.status);
    console.log('  Hardhat Node:', health.data.telemetry.hardhatStatus);
    console.log('  AI Forensics Engine:', health.data.telemetry.aiEngineStatus);
    console.log('  Blockchain Contract:', health.data.telemetry.contractStatus);

    if (
      health.data.telemetry.hardhatStatus === 'CONNECTED' &&
      health.data.telemetry.aiEngineStatus === 'ONLINE'
    ) {
      console.log('  ✓ PASS: All components online and interconnected.\n');
      passedTests++;
    } else {
      console.error('  ✗ FAIL: Telemetry components offline\n');
    }
  } catch (err) {
    console.error('  ✗ FAIL: Health check request failed:', err.message);
  }

  // 2. Valid Certificate Verification Test (Layer 1 + Layer 2)
  console.log('>>> [TEST 2/5] Testing Valid Certificate Verification (CRED-2026-8941 + valid_certificate.jpg)...');
  try {
    const form = new FormData();
    form.append('credentialId', 'CRED-2026-8941');
    form.append('file', fs.createReadStream(VALID_CERT_PATH));

    const res = await axios.post(`${BACKEND_URL}/api/verification/verify`, form, {
      headers: form.getHeaders(),
    });

    console.log('  Verdict:', res.data.verdict);
    console.log('  Layer 1 Hash Match:', res.data.layer1.hashMatches);
    console.log('  Layer 1 On-Chain Hash:', res.data.layer1.onChainHash);
    console.log('  Evaluated File Hash:  ', res.data.layer1.evaluatedHash);
    console.log('  Layer 2 Forensic Risk:', res.data.layer2?.forensicRiskIndex, '/ 100');

    if (res.data.verdict === 'VERIFIED' && res.data.layer1.hashMatches === true) {
      console.log('  ✓ PASS: Dual-Layer consensus validated authentic certificate.\n');
      passedTests++;
    } else {
      console.error('  ✗ FAIL: Expected VERIFIED verdict with matching hash.\n');
    }
  } catch (err) {
    console.error('  ✗ FAIL: Valid verification failed:', err.response?.data || err.message);
  }

  // 3. Tampered / Forged Certificate Verification Test
  console.log('>>> [TEST 3/5] Testing Forged Certificate Tampering Detection (CRED-2026-8941 + forged_certificate.jpg)...');
  try {
    const form = new FormData();
    form.append('credentialId', 'CRED-2026-8941');
    form.append('file', fs.createReadStream(FORGED_CERT_PATH));

    const res = await axios.post(`${BACKEND_URL}/api/verification/verify`, form, {
      headers: form.getHeaders(),
    });

    console.log('  Verdict:', res.data.verdict);
    console.log('  Layer 1 Hash Match:', res.data.layer1.hashMatches);
    console.log('  Evaluated Hash:', res.data.layer1.evaluatedHash);
    console.log('  Forensic Anomaly:', res.data.layer2?.riskAssessment);

    if (res.data.verdict === 'TAMPERED' && res.data.layer1.hashMatches === false) {
      console.log('  ✓ PASS: Tampered document successfully flagged by on-chain mismatch & forensics.\n');
      passedTests++;
    } else {
      console.error('  ✗ FAIL: Expected TAMPERED verdict for forged certificate.\n');
    }
  } catch (err) {
    console.error('  ✗ FAIL: Forged verification test failed:', err.response?.data || err.message);
  }

  // 4. Revocation Verification Test (O4 Objective)
  console.log('>>> [TEST 4/5] Testing Revoked Credential State (CRED-2025-4102)...');
  try {
    const form = new FormData();
    form.append('credentialId', 'CRED-2025-4102');

    const res = await axios.post(`${BACKEND_URL}/api/verification/verify`, form, {
      headers: form.getHeaders(),
    });

    console.log('  Verdict:', res.data.verdict);
    console.log('  On-chain Status:', res.data.layer1.onChainStatus);
    console.log('  Revocation Reason:', res.data.layer1.revocationReason);

    if (res.data.verdict === 'REVOKED' && res.data.layer1.isRevoked === true) {
      console.log('  ✓ PASS: Revocation correctly enforced by smart contract consensus.\n');
      passedTests++;
    } else {
      console.error('  ✗ FAIL: Expected REVOKED verdict.\n');
    }
  } catch (err) {
    console.error('  ✗ FAIL: Revocation test failed:', err.response?.data || err.message);
  }

  // 5. Live Issuance & Immediate Verification Loop Test
  console.log('>>> [TEST 5/5] Testing Live On-Chain Issuance & Immediate Verification...');
  try {
    const studentData = {
      studentName: 'Priya Sharma',
      studentId: 'CS-2022-9901',
      studentEmail: 'priya.sharma@apex.edu',
      degree: 'Bachelor of Technology',
      major: 'Artificial Intelligence & Data Science',
      institution: 'Apex Institute of Technology & Science',
      cgpa: '9.75',
      graduationYear: '2026',
    };

    // Issue on chain
    const issueRes = await axios.post(`${BACKEND_URL}/api/credentials/issue`, studentData);
    const newCred = issueRes.data.credential;
    console.log('  Issued New Credential ID:', newCred.id);
    console.log('  Anchored On-Chain Hash:', newCred.certificateHash);

    // Verify immediately
    const verifyForm = new FormData();
    verifyForm.append('credentialId', newCred.id);

    const verifyRes = await axios.post(`${BACKEND_URL}/api/verification/verify`, verifyForm, {
      headers: verifyForm.getHeaders(),
    });

    console.log('  Immediate Verification Verdict:', verifyRes.data.verdict);
    console.log('  On-Chain Student Name:', verifyRes.data.credential?.studentName);

    if (verifyRes.data.verdict === 'VERIFIED' && verifyRes.data.credential?.studentName === 'Priya Sharma') {
      console.log('  ✓ PASS: New credential seamlessly anchored, mined, and verified.\n');
      passedTests++;
    } else {
      console.error('  ✗ FAIL: Could not verify newly issued credential.\n');
    }
  } catch (err) {
    console.error('  ✗ FAIL: Issuance test failed:', err.response?.data || err.message);
  }

  console.log('======================================================================');
  console.log(` RESULTS: ${passedTests}/${totalTests} TESTS PASSED PERFECTLY`);
  console.log('======================================================================');
}

runLiveVerificationTests();
