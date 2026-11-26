const hre = require("hardhat");

async function main() {
  const [signer] = await hre.ethers.getSigners();

  console.log("Network:", hre.network.name);
  console.log("Chain ID:", hre.network.config.chainId);
  console.log("Deployment wallet:", signer.address);

  const balance = await hre.ethers.provider.getBalance(signer.address);
  console.log("Wallet balance:", hre.ethers.formatEther(balance), "POL");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
