const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ProcurementOrder", function () {
  let contract, buyer, seller, inspector;

  beforeEach(async () => {
    [buyer, seller, inspector] = await ethers.getSigners();
    const Contract = await ethers.getContractFactory("ProcurementOrder");
    contract = await Contract.deploy(inspector.address);
    await contract.waitForDeployment();
  });

  it("should create an order", async () => {
    await contract.connect(buyer).createOrder(
      seller.address,
      "Wheat",
      { value: ethers.parseEther("1") }
    );

    const order = await contract.orders(1);
    expect(order.buyer).to.equal(buyer.address);
    expect(order.status).to.equal(0); // Created
  });

  it("should inspect and release payment", async () => {
    await contract.connect(buyer).createOrder(
      seller.address,
      "Rice",
      { value: ethers.parseEther("1") }
    );

    await contract.connect(inspector).inspectOrder(1);
    await contract.connect(buyer).confirmDelivery(1);

    const order = await contract.orders(1);
    expect(order.status).to.equal(2); // Completed
  });

  it("should cancel and refund", async () => {
    await contract.connect(buyer).createOrder(
      seller.address,
      "Corn",
      { value: ethers.parseEther("1") }
    );

    await contract.connect(buyer).cancelOrder(1);

    const order = await contract.orders(1);
    expect(order.status).to.equal(3); // Cancelled
  });
  it("should NOT allow non-buyer to confirm delivery", async () => {
  await contract.connect(buyer).createOrder(
    seller.address,
    "Wheat",
    { value: ethers.parseEther("1") }
  );

  await contract.connect(inspector).inspectOrder(1);

  await expect(
    contract.connect(seller).confirmDelivery(1)
  ).to.be.revertedWith("Only buyer");
});
it("should NOT allow non-inspector to inspect order", async () => {
  await contract.connect(buyer).createOrder(
    seller.address,
    "Rice",
    { value: ethers.parseEther("1") }
  );

  await expect(
    contract.connect(seller).inspectOrder(1)
  ).to.be.revertedWith("Not inspector");
});
it("should NOT confirm delivery if not inspected", async () => {
  await contract.connect(buyer).createOrder(
    seller.address,
    "Corn",
    { value: ethers.parseEther("1") }
  );

  await expect(
    contract.connect(buyer).confirmDelivery(1)
  ).to.be.revertedWith("Not inspected");
});
it("should NOT create order with zero ETH", async () => {
  await expect(
    contract.connect(buyer).createOrder(
      seller.address,
      "Wheat",
      { value: 0 }
    )
  ).to.be.revertedWith("Payment required");
});
it("should NOT create order with zero address seller", async () => {
  await expect(
    contract.connect(buyer).createOrder(
      ethers.ZeroAddress,
      "Rice",
      { value: ethers.parseEther("1") }
    )
  ).to.be.revertedWith("Invalid seller");
});
it("should NOT cancel order after inspection", async () => {
  await contract.connect(buyer).createOrder(
    seller.address,
    "Corn",
    { value: ethers.parseEther("1") }
  );

  await contract.connect(inspector).inspectOrder(1);

  await expect(
    contract.connect(buyer).cancelOrder(1)
  ).to.be.revertedWith("Cannot cancel");
});
it("should NOT inspect order twice", async () => {
  await contract.connect(buyer).createOrder(
    seller.address,
    "Barley",
    { value: ethers.parseEther("1") }
  );

  await contract.connect(inspector).inspectOrder(1);

  await expect(
    contract.connect(inspector).inspectOrder(1)
  ).to.be.revertedWith("Invalid state");
});


});
