const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying QueueFree to Monad Testnet...");

  const QueueFree = await ethers.getContractFactory("QueueFree");
  const queueFree = await QueueFree.deploy();

  await queueFree.waitForDeployment();

  console.log(`✅ QueueFree deployed at: ${await queueFree.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
