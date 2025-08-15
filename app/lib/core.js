export const CORE = {
  RPC: process.env.NEXT_PUBLIC_CORE_TESTNET_RPC || process.env.CORE_TESTNET_RPC || 'https://rpc.test.btcs.network',
  CHAIN_ID: 1115,
  EXPLORER_BASE: 'https://scan.test.btcs.network',
  WALLETCONNECT_PROJECT_ID: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || process.env.WALLETCONNECT_PROJECT_ID || ''
}

export const coreTestnetChain = {
  id: CORE.CHAIN_ID,
  name: 'Core Testnet',
  network: 'core-testnet',
  nativeCurrency: { decimals: 18, name: 'tCORE', symbol: 'tCORE' },
  rpcUrls: { public: { http: [CORE.RPC] }, default: { http: [CORE.RPC] } },
  blockExplorers: { default: { name: 'Core Testnet', url: CORE.EXPLORER_BASE } },
  testnet: true,
}

// Multi-network support - Contract addresses per network
export const CONTRACT_ADDRESSES = {
  1115: '0xa5b7a2ACc4394788d5F721BFa55fa1abcA9970ac', // Core Testnet (your deployed contract)
  1114: '0xa5b7a2ACc4394788d5F721BFa55fa1abcA9970ac', // Core Testnet (alternative chain ID)
  195: null, // XLayer Testnet (deploy when needed)
  1: null, // Ethereum Mainnet (deploy when needed)
  137: null, // Polygon (deploy when needed)
  56: null, // BSC (deploy when needed)
  11155111: null, // Sepolia Testnet
  5: null, // Goerli Testnet
  80001: null, // Polygon Mumbai
  97: null, // BSC Testnet
  42161: null, // Arbitrum
  10: null, // Optimism
  // Add more networks as needed
}

// Get contract address for current network
export const getContractAddress = (chainId) => {
  return CONTRACT_ADDRESSES[chainId] || null
}


