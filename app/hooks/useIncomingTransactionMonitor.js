'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAccount, usePublicClient } from 'wagmi'
import { transactionService } from '../services/transactionService'

/**
 * Hook for monitoring incoming transactions to detect phishing attempts
 * Polls blockchain for transactions sent TO the user's address
 */
export function useIncomingTransactionMonitor() {
  const { address, isConnected } = useAccount()
  const publicClient = usePublicClient()
  const [incomingTxs, setIncomingTxs] = useState([])
  const [phishingAlerts, setPhishingAlerts] = useState([])
  const [lastCheckedBlock, setLastCheckedBlock] = useState(null)

  // Add phishing alert
  const addPhishingAlert = useCallback((alert) => {
    const id = Date.now()
    const newAlert = { ...alert, id, timestamp: new Date() }
    setPhishingAlerts(prev => [newAlert, ...prev.slice(0, 19)]) // Keep last 20
    
    // Auto-remove after 30 seconds for phishing alerts (longer than normal notifications)
    setTimeout(() => {
      setPhishingAlerts(prev => prev.filter(a => a.id !== id))
    }, 30000)
  }, [])

  // Analyze incoming transaction for phishing patterns
  const analyzeIncomingTransaction = useCallback(async (tx) => {
    try {
      // Check for dust attack patterns
      const value = parseFloat(tx.value || '0')
      if (value > 0 && value < 0.001) {
        addPhishingAlert({
          type: 'warning',
          title: '🚨 Dust Attack Detected',
          message: `Received ${value} ETH from ${tx.from.slice(0,8)}... - Potential tracking attempt`,
          txHash: tx.hash,
          severity: 'medium'
        })
      }

      // Check for suspicious token transfers
      if (tx.input && tx.input !== '0x') {
        // This is likely a token transfer or contract interaction
        const analysis = await transactionService.analyzeTransaction(tx.hash);

        if (analysis.score > 50) {
          addPhishingAlert({
            type: 'error',
            title: '🔴 High Risk Incoming Transaction',
            message: `Received suspicious transaction - Risk Score: ${analysis.score}/100`,
            txHash: tx.hash,
            severity: 'high',
            details: analysis.explanation,
          });
        }
      }

      // Check for fake token patterns
      if (tx.tokenTransfers && tx.tokenTransfers.length > 0) {
        for (const transfer of tx.tokenTransfers) {
          // Check for fake popular token names
          const suspiciousNames = ['USDC', 'USDT', 'WETH', 'BTC', 'ETH']
          const tokenName = transfer.tokenSymbol?.toUpperCase()
          
          if (suspiciousNames.includes(tokenName) && !isVerifiedToken(transfer.tokenAddress)) {
            addPhishingAlert({
              type: 'error',
              title: '🚨 Fake Token Detected',
              message: `Received fake ${tokenName} token - Do not interact!`,
              txHash: tx.hash,
              severity: 'critical'
            })
          }
        }
      }

    } catch (error) {
      console.error('Failed to analyze incoming transaction:', error)
    }
  }, [addPhishingAlert])

  // Check for verified token addresses (simplified - would use real registry)
  const isVerifiedToken = (tokenAddress) => {
    const verifiedTokens = new Set([
      '0xA0b86a33E6441d0C0b0d8d8C3b4c8e8c5e8c8e8c', // Example verified USDC
      '0xdAC17F958D2ee523a2206206994597C13D831ec7', // Example verified USDT
      // Add more verified token addresses
    ])
    return verifiedTokens.has(tokenAddress.toLowerCase())
  }

  // Poll for incoming transactions
  const checkIncomingTransactions = useCallback(async () => {
    if (!isConnected || !address || !publicClient) return

    try {
      const currentBlock = await publicClient.getBlockNumber()
      const fromBlock = lastCheckedBlock || (currentBlock - 10n) // Check last 10 blocks initially
      
      // Get transactions to our address
      const logs = await publicClient.getLogs({
        address: address,
        fromBlock,
        toBlock: currentBlock
      })

      // Process each transaction
      for (const log of logs) {
        const tx = await publicClient.getTransaction({ hash: log.transactionHash })
        if (tx.to?.toLowerCase() === address.toLowerCase()) {
          // This is an incoming transaction
          setIncomingTxs(prev => {
            const exists = prev.some(existing => existing.hash === tx.hash)
            if (!exists) {
              analyzeIncomingTransaction(tx)
              return [tx, ...prev.slice(0, 49)] // Keep last 50
            }
            return prev
          })
        }
      }

      setLastCheckedBlock(currentBlock)
    } catch (error) {
      console.error('Failed to check incoming transactions:', error)
    }
  }, [address, isConnected, publicClient, lastCheckedBlock, analyzeIncomingTransaction])

  // Set up polling interval
  useEffect(() => {
    if (!isConnected || !address) return

    // Initial check
    checkIncomingTransactions()

    // Poll every 10 seconds for incoming transactions
    const interval = setInterval(checkIncomingTransactions, 10000)

    return () => clearInterval(interval)
  }, [isConnected, address, checkIncomingTransactions])

  return {
    incomingTxs,
    phishingAlerts,
    clearAlert: (id) => setPhishingAlerts(prev => prev.filter(a => a.id !== id))
  }
}
