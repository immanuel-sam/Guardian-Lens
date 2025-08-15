import hre from "hardhat";
import { writeFileSync } from "fs";

async function main() {
  console.log("🚀 Deploying RiskRegistry contract to Core Testnet...");

  // Get the contract factory
  const RiskRegistry = await hre.ethers.getContractFactory("RiskRegistry");
  
  // Deploy the contract
  const riskRegistry = await RiskRegistry.deploy();
  
  // Wait for deployment to complete
  await riskRegistry.waitForDeployment();
  
  const address = await riskRegistry.getAddress();
  
  console.log("✅ RiskRegistry deployed successfully!");
  console.log("📍 Contract Address:", address);
  console.log("🔗 Core Testnet Explorer: https://scan.test2.btcs.network/address/" + address);
  
  // Verify the contract on Core Testnet Explorer
  console.log("🔍 Verifying contract on Core Testnet Explorer...");
  
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: [],
    });
    console.log("✅ Contract verified successfully!");
  } catch (error) {
    console.log("⚠️  Contract verification failed:", error.message);
  }
  
  console.log("\n📋 Deployment Summary:");
  console.log("Network: Core Testnet");
  console.log("Contract: RiskRegistry");
  console.log("Address:", address);
  console.log("Owner:", await riskRegistry.owner());
  
  // Save deployment info
  const deploymentInfo = {
    network: "core-testnet",
    contract: "RiskRegistry",
    address: address,
    deployer: (await hre.ethers.getSigners())[0].address,
    timestamp: new Date().toISOString(),
    chainId: 1114
  };
  
  console.log("\n💾 Deployment info saved to deployment.json");
  writeFileSync(
    'deployment.json', 
    JSON.stringify(deploymentInfo, null, 2)
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
