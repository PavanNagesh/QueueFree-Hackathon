const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("QueueFree", function () {
  let queueFree, owner, user1;

  beforeEach(async function () {
  [owner, user1, user2] = await ethers.getSigners();
  const QueueFree = await ethers.getContractFactory("QueueFree");
  queueFree = await QueueFree.deploy();
});


  it("Should let a user create a request", async function () {
    await expect(queueFree.connect(user1).createRequest(100))
      .to.emit(queueFree, "RequestCreated")
      .withArgs(0, user1.address, 100);

    const req = await queueFree.getRequest(0);
    expect(req.user).to.equal(user1.address);
    expect(req.amount).to.equal(100);
    expect(req.completed).to.equal(false);
  });

  it("Should let the owner complete a request", async function () {
    await queueFree.connect(user1).createRequest(200);

    await expect(queueFree.completeRequest(0))
      .to.emit(queueFree, "RequestCompleted")
      .withArgs(0, user1.address);

    const req = await queueFree.getRequest(0);
    expect(req.completed).to.equal(true);
  });

  it("Should not allow completing a request twice", async function () {
    await queueFree.connect(user1).createRequest(300);
    await queueFree.completeRequest(0);

    await expect(queueFree.completeRequest(0))
      .to.be.revertedWith("Already completed");
  });
});
