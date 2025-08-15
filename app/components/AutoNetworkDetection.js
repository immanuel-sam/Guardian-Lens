'use client'

import { useEffect } from 'react'
import { useNetwork, useAccount } from 'wagmi'
import { getContractAddress } from '../lib/core'

/**
 * Automatic network detection component
 * Detects user's current network without requiring manual switching
 */
export function AutoNetworkDetection() {
  const { chain } = useNetwork()
  const { isConnected } = useAccount()

  useEffect(() => {
    if (!isConnected || !chain) return

    // Log current network for debugging
    console.log(`Auto-detected network: ${chain.name} (Chain ID: ${chain.id})`)
    
    // Check if contract is available on current network
    const contractAddress = getContractAddress(chain.id)
    if (contractAddress) {
      console.log(`Contract available at: ${contractAddress}`)
    } else {
      console.log('Contract not deployed on this network - AI analysis still available')
    }

    // Store network info in localStorage for persistence
    try {
      localStorage.setItem('guardian_lens_last_network', JSON.stringify({
        chainId: chain.id,
        name: chain.name,
        hasContract: !!contractAddress,
        timestamp: Date.now()
      }))
    } catch (error) {
      console.warn('Failed to store network info:', error)
    }

  }, [chain, isConnected])

  // This component doesn't render anything - it's purely for network detection
  return null
}
