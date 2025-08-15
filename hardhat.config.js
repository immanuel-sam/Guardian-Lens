import "@nomicfoundation/hardhat-toolbox";
import { config as dotenvConfig } from "dotenv";

dotenvConfig();

/** @type import('hardhat/config').HardhatUserConfig */
const hardhatConfig = {
  solidity: "0.8.19",
  networks: {
    "core-testnet": {
      url: process.env.CORE_TESTNET_RPC_URL || "https://rpc.test2.btcs.network",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 1114,
    },
  },
  etherscan: {
    apiKey: {
      "core-testnet": process.env.CORESCAN_API_KEY || "",
    },
    customChains: [
      {
        network: "core-testnet",
        chainId: 1114,
        urls: {
          apiURL: "https://scan.test2.btcs.network/api",
          browserURL: "https://scan.test2.btcs.network",
        },
      },
    ],
  },
};

export default hardhatConfig;
