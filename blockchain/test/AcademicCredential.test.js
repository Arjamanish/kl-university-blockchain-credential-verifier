const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AcademicCredential Smart Contract (O1 - O5)", function () {
  let credentialContract;
  let owner, registrar, unauthorizedUser, employer;

  const validHash1 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
  const validHash2 = "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e";

  beforeEach(async function () {
    [owner, registrar, unauthorizedUser, employer] = await ethers.getSigners();

    const AcademicCredential = await ethers.getContractFactory("AcademicCredential");
    credentialContract = await AcademicCredential.deploy();
    await credentialContract.waitForDeployment();

    // Authorize registrar
    await credentialContract.setRegistrar(registrar.address, true);
  });

  describe("1. Access Control & Authorization", function () {
    it("Should set the deployer as owner and initial registrar", async function () {
      expect(await credentialContract.owner()).to.equal(owner.address);
      expect(await credentialContract.isRegistrar(owner.address)).to.be.true;
    });

    it("Should allow owner to authorize a new registrar", async function () {
      expect(await credentialContract.isRegistrar(registrar.address)).to.be.true;
    });

    it("Negative Test (O5): Non-owner should not be able to authorize registrars", async function () {
      await expect(
        credentialContract.connect(unauthorizedUser).setRegistrar(unauthorizedUser.address, true)
      ).to.be.revertedWith("Caller is not the contract owner");
    });
  });

  describe("2. Credential Issuance (O1 / O4)", function () {
    it("Should allow authorized registrar to issue a new credential", async function () {
      const tx = await credentialContract.connect(registrar).issueCredential(
        "CRED-2026-0001",
        "STU-001",
        "Alice Smith",
        "B.Tech",
        "Computer Science",
        "Apex Institute",
        "9.5",
        "2026-06-15",
        validHash1,
        "QmTestCid123"
      );

      await expect(tx)
        .to.emit(credentialContract, "CredentialIssued")
        .withArgs("CRED-2026-0001", validHash1, "STU-001", registrar.address, (await ethers.provider.getBlock(tx.blockNumber)).timestamp);

      const cred = await credentialContract.getCredentialById("CRED-2026-0001");
      expect(cred.studentName).to.equal("Alice Smith");
      expect(cred.status).to.equal(0); // ACTIVE
    });

    it("Negative Test (O5): Unauthorized user cannot issue a credential", async function () {
      await expect(
        credentialContract.connect(unauthorizedUser).issueCredential(
          "CRED-2026-0002",
          "STU-002",
          "Bob Rogue",
          "B.Tech",
          "Fraud Dept",
          "Apex Institute",
          "10.0",
          "2026-06-15",
          validHash2,
          "QmFakeCid"
        )
      ).to.be.revertedWith("Caller is not an authorized registrar");
    });

    it("Negative Test (O5): Should reject invalid SHA-256 hash length", async function () {
      await expect(
        credentialContract.connect(registrar).issueCredential(
          "CRED-2026-0003",
          "STU-003",
          "Charlie",
          "B.Tech",
          "CS",
          "Apex",
          "8.0",
          "2026-06-15",
          "shortHash123",
          "QmCid"
        )
      ).to.be.revertedWith("Invalid SHA-256 hash length (must be 64 hex characters)");
    });

    it("Negative Test (O5): Should prevent duplicate credential ID or duplicate hash", async function () {
      await credentialContract.connect(registrar).issueCredential(
        "CRED-DUP-01",
        "STU-004",
        "Diana",
        "B.Tech",
        "CS",
        "Apex",
        "8.9",
        "2026-06-15",
        validHash1,
        "QmCid"
      );

      // Attempt duplicate ID
      await expect(
        credentialContract.connect(registrar).issueCredential(
          "CRED-DUP-01",
          "STU-005",
          "Different Name",
          "B.Tech",
          "CS",
          "Apex",
          "7.5",
          "2026-06-15",
          validHash2,
          "QmCid2"
        )
      ).to.be.revertedWith("Credential ID already exists on-chain");

      // Attempt duplicate Hash
      await expect(
        credentialContract.connect(registrar).issueCredential(
          "CRED-DUP-02",
          "STU-006",
          "Another Name",
          "B.Tech",
          "CS",
          "Apex",
          "9.0",
          "2026-06-15",
          validHash1, // Same hash
          "QmCid3"
        )
      ).to.be.revertedWith("Certificate hash already anchored");
    });
  });

  describe("3. Credential Verification (O3)", function () {
    beforeEach(async function () {
      await credentialContract.connect(registrar).issueCredential(
        "CRED-VERIFY-01",
        "STU-100",
        "Emma Watson",
        "B.Tech",
        "AI",
        "Apex Institute",
        "9.8",
        "2026-06-15",
        validHash1,
        "QmEmmaCid"
      );
    });

    it("Should accurately verify a clean, matching credential", async function () {
      const [exists, isRevoked, hashMatches, issuer] = await credentialContract
        .connect(employer)
        .verifyCredential("CRED-VERIFY-01", validHash1);

      expect(exists).to.be.true;
      expect(isRevoked).to.be.false;
      expect(hashMatches).to.be.true;
      expect(issuer).to.equal(registrar.address);
    });

    it("Negative Test (O5): Should report hash mismatch when altered document hash provided", async function () {
      const alteredHash = "1111111111111111111111111111111111111111111111111111111111111111";
      const [exists, isRevoked, hashMatches] = await credentialContract
        .connect(employer)
        .verifyCredential("CRED-VERIFY-01", alteredHash);

      expect(exists).to.be.true;
      expect(isRevoked).to.be.false;
      expect(hashMatches).to.be.false; // Hash altered!
    });

    it("Negative Test (O5): Should return exists=false for nonexistent credential ID", async function () {
      const [exists] = await credentialContract
        .connect(employer)
        .verifyCredential("CRED-NONEXISTENT", validHash1);

      expect(exists).to.be.false;
    });

    it("Should allow lookup by SHA-256 hash", async function () {
      const cred = await credentialContract.getCredentialByHash(validHash1);
      expect(cred.id).to.equal("CRED-VERIFY-01");
      expect(cred.studentName).to.equal("Emma Watson");
    });
  });

  describe("4. Revocation System (O4)", function () {
    beforeEach(async function () {
      await credentialContract.connect(registrar).issueCredential(
        "CRED-REV-01",
        "STU-200",
        "Franklin Ray",
        "B.Tech",
        "CSE",
        "Apex Institute",
        "7.2",
        "2026-06-15",
        validHash1,
        "QmFrankCid"
      );
    });

    it("Should allow registrar to revoke with audit rationale", async function () {
      const reason = "Administrative Audit: Plagiarized capstone submission.";
      const tx = await credentialContract.connect(registrar).revokeCredential("CRED-REV-01", reason);

      await expect(tx)
        .to.emit(credentialContract, "CredentialRevoked")
        .withArgs("CRED-REV-01", reason, registrar.address, (await ethers.provider.getBlock(tx.blockNumber)).timestamp);

      const cred = await credentialContract.getCredentialById("CRED-REV-01");
      expect(cred.status).to.equal(1); // REVOKED
      expect(cred.revocationReason).to.equal(reason);

      // Verifier query must return isRevoked = true
      const [exists, isRevoked] = await credentialContract.verifyCredential("CRED-REV-01", validHash1);
      expect(exists).to.be.true;
      expect(isRevoked).to.be.true;
    });

    it("Negative Test (O5): Non-registrar cannot execute revocation", async function () {
      await expect(
        credentialContract.connect(unauthorizedUser).revokeCredential("CRED-REV-01", "Malicious attempt")
      ).to.be.revertedWith("Caller is not an authorized registrar");
    });

    it("Negative Test (O5): Cannot revoke an already revoked credential", async function () {
      await credentialContract.connect(registrar).revokeCredential("CRED-REV-01", "First revocation");

      await expect(
        credentialContract.connect(registrar).revokeCredential("CRED-REV-01", "Second attempt")
      ).to.be.revertedWith("Credential is already revoked");
    });
  });
});
