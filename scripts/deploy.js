async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying with account:", deployer.address);

  const Contract = await ethers.getContractFactory("ProcurementOrder");
  const contract = await Contract.deploy(deployer.address);

  await contract.waitForDeployment();

  console.log("ProcurementOrder deployed to:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
