const hre = require("hardhat");

async function main() {
  const address = "0xA5c73a31b8300AF269ED3E5DbBE078dDbE0e8E93";

  const code = await hre.ethers.provider.getCode(address);
  const [signer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(signer.address);

  console.log("Network:", hre.network.name);
  console.log("Contract address:", address);
  console.log("Contract deployed:", code !== "0x");
  console.log("Contract bytecode length:", code.length);
  console.log("Wallet balance:", hre.ethers.formatEther(balance), "POL");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});