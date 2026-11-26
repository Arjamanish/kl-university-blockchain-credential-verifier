const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("--------------------------------------------------");
  console.log("Deploying AcademicCredential Smart Contract...");
  console.log("--------------------------------------------------");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deploying with account: ${deployer.address}`);

  const AcademicCredential = await hre.ethers.getContractFactory("AcademicCredential");
  const credentialContract = await AcademicCredential.deploy();
  await credentialContract.waitForDeployment();

  const contractAddress = await credentialContract.getAddress();
  console.log(`AcademicCredential deployed successfully to: ${contractAddress}`);

  // Seed sample initial credentials for O1-O5 demonstrations
  console.log("\nSeeding initial credentials on-chain...");

  const sample1 = {
    id: "CRED-2026-8941",
    studentId: "CS-2022-8491",
    studentName: "Alex Morgan",
    degree: "Bachelor of Technology",
    major: "Computer Science & Engineering",
    institution: "K L Deemed to be University (KLEF)",
    cgpa: "9.42",
    issueDate: "2026-06-15",
    certificateHash: "3a99fb6b78a9ed930faa8a5f63619f001dcebe471466580464fd310c2695517c",
    ipfsCid: "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
  };

  const tx1 = await credentialContract.issueCredential(
    sample1.id,
    sample1.studentId,
    sample1.studentName,
    sample1.degree,
    sample1.major,
    sample1.institution,
    sample1.cgpa,
    sample1.issueDate,
    sample1.certificateHash,
    sample1.ipfsCid
  );
  await tx1.wait();
  console.log(`  ✓ Anchored: ${sample1.id} (${sample1.studentName})`);

  const sample2 = {
    id: "CRED-2025-4102",
    studentId: "IS-2021-1029",
    studentName: "Jordan Lee",
    degree: "Bachelor of Science",
    major: "Cybersecurity & Information Assurance",
    institution: "K L Deemed to be University (KLEF)",
    cgpa: "8.76",
    issueDate: "2025-05-20",
    certificateHash: "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e",
    ipfsCid: "QmZ4tDuvesekSs4qM5ZBKpXiZGun7S2CYtEZRB3DYXkjGx",
  };

  const tx2 = await credentialContract.issueCredential(
    sample2.id,
    sample2.studentId,
    sample2.studentName,
    sample2.degree,
    sample2.major,
    sample2.institution,
    sample2.cgpa,
    sample2.issueDate,
    sample2.certificateHash,
    sample2.ipfsCid
  );
  await tx2.wait();
  console.log(`  ✓ Anchored: ${sample2.id} (${sample2.studentName})`);

  // Revoke sample2 to fulfill O4 Demonstration
  const txRevoke = await credentialContract.revokeCredential(
    sample2.id,
    "Administrative Revocation: Course credit deficit identified during retroactive audit."
  );
  await txRevoke.wait();
  console.log(`  ✓ Revoked: ${sample2.id} (O4 demonstration state verified)`);

  const sample3 = {
    id: "CRED-2026-5520",
    studentId: "AI-2022-3341",
    studentName: "Taylor Reed",
    degree: "Master of Technology",
    major: "Artificial Intelligence & Robotics",
    institution: "K L Deemed to be University (KLEF)",
    cgpa: "9.85",
    issueDate: "2026-07-02",
    certificateHash: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    ipfsCid: "QmPZ9gcCEpqKTo6aq61g2nXGUhM49wbdukVaTe7n2ZSQxK",
  };

  const tx3 = await credentialContract.issueCredential(
    sample3.id,
    sample3.studentId,
    sample3.studentName,
    sample3.degree,
    sample3.major,
    sample3.institution,
    sample3.cgpa,
    sample3.issueDate,
    sample3.certificateHash,
    sample3.ipfsCid
  );
  await tx3.wait();
  console.log(`  ✓ Anchored: ${sample3.id} (${sample3.studentName})`);

  // Export contract deployment info and ABI for backend & frontend
  const artifactPath = path.join(
    __dirname,
    "../artifacts/contracts/AcademicCredential.sol/AcademicCredential.json"
  );
  let abi = [];
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    abi = artifact.abi;
  }

  const deploymentData = {
    contractAddress,
    network: hre.network.name,
    chainId: hre.network.config.chainId || 31337,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    abi,
  };

  const outputDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(outputDir, `${hre.network.name}.json`),
    JSON.stringify(deploymentData, null, 2)
  );
  console.log(`\nDeployment metadata exported to: ${path.join(outputDir, `${hre.network.name}.json`)}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
