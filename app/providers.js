'use client'

import { RainbowKitProvider, getDefaultWallets, connectorsForWallets, darkTheme } from '@rainbow-me/rainbowkit'
import { configureChains, createConfig, WagmiConfig } from 'wagmi'
import { mainnet, polygon, bsc, arbitrum, optimism, sepolia, goerli, polygonMumbai, bscTestnet } from 'wagmi/chains'
import { publicProvider } from 'wagmi/providers/public'
import { CORE, coreTestnetChain } from './lib/core'
import '@rainbow-me/rainbowkit/styles.css'

// Multi-network support - Add popular networks including testnets
// XLayer Testnet configuration
const xlayerTestnet = {
  id: 195,
  name: 'XLayer Testnet',
  network: 'xlayer-testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'X1',
    symbol: 'X1',
  },
  rpcUrls: {
    public: { http: ['https://testrpc.x1.xyz'] },
    default: { http: ['https://testrpc.x1.xyz'] },
  },
  blockExplorers: {
    default: { name: 'OKX Explorer', url: 'https://www.okx.com/explorer/xlayer-test' },
  },
  testnet: true,
}

const supportedChains = [
  coreTestnetChain,  // Your primary network with deployed contract
  xlayerTestnet,     // XLayer Testnet
  mainnet,           // Ethereum Mainnet
  sepolia,           // Ethereum Sepolia Testnet
  goerli,            // Ethereum Goerli Testnet
  polygon,           // Polygon
  polygonMumbai,     // Polygon Mumbai Testnet
  bsc,              // Binance Smart Chain
  bscTestnet,        // BSC Testnet
  arbitrum,         // Arbitrum
  optimism,         // Optimism
]

// Configure chains & providers
const { chains, publicClient, webSocketPublicClient } = configureChains(
  supportedChains,
  [publicProvider()]
)

// Set up wallets
const { wallets } = getDefaultWallets({
  appName: 'Guardian Lens',
  projectId: CORE.WALLETCONNECT_PROJECT_ID || 'dev-placeholder',
  chains,
})

const connectors = connectorsForWallets([...wallets])

// Set up wagmi config
const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  publicClient,
  webSocketPublicClient,
})

// Custom retro theme for RainbowKit
const retroTheme = darkTheme({
  accentColor: '#00ff00',
  accentColorForeground: '#000000',
  borderRadius: 'none',
  fontStack: 'mono',
  overlayBlur: 'small',
});

retroTheme.colors.modalBackground = '#000000';
retroTheme.colors.modalBorder = '#00ff00';
retroTheme.colors.modalText = '#00ff00';
retroTheme.colors.modalTextSecondary = '#00cc00';
retroTheme.colors.connectButtonBackground = '#000000';
retroTheme.colors.connectButtonInnerBackground = '#000000';
retroTheme.colors.connectButtonText = '#00ff00';
retroTheme.shadows.connectButton = '0 0 5px #00ff00';

export function Providers({ children }) {
  return (
    <WagmiConfig config={wagmiConfig}>
      <RainbowKitProvider 
        chains={chains}
        showRecentTransactions={true}
        theme={retroTheme}
      >
        {children}
      </RainbowKitProvider>
    </WagmiConfig>
  )
}
