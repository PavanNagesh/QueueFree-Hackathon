const { ethers } = require("hardhat");

async function main() {
  const contractAddress = "0x94554708540A49b89f0D5Ad85904B551B1c4709f";

  // Get signer
  const [deployer] = await ethers.getSigners();

  console.log(`✅ Connected with account: ${deployer.address}`);

  // Attach to deployed contract
  const QueueFree = await ethers.getContractFactory("QueueFree");
  const queueFree = await QueueFree.attach(contractAddress);

  console.log(`✅ QueueFree attached at: ${contractAddress}`);

  // STEP 1: Get current txId counter
  const nextId = await queueFree.nextTxId();

  // STEP 2: Create a new request
  const tx = await queueFree.createRequest(123); // amount = 123
  await tx.wait();
  console.log(`📝 Created request with amount 123 at ID ${nextId}`);

  // STEP 3: Complete the request
  const tx2 = await queueFree.completeRequest(nextId);
  await tx2.wait();
  console.log(`✅ Request ${nextId} marked as completed`);

  // STEP 4: Show all requests so far
  const latestId = await queueFree.nextTxId();
  console.log(`📋 Total requests so far: ${latestId}`);

  for (let i = 0; i < latestId; i++) {
    const req = await queueFree.getRequest(i);
    console.log(
      `🔍 Request ${i}: user=${req[0]}, amount=${req[1].toString()}, completed=${req[2]}, timestamp=${req[3].toString()}`
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
