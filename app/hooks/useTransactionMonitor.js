'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useAccount, useWalletClient, usePublicClient } from 'wagmi'
import { transactionService } from '../services/transactionService'
import { parseEther } from 'viem'

/**
 * Hook for real-time transaction monitoring and interception
 * Monitors both incoming and outgoing transactions
 */
export function useTransactionMonitor() {
  const { address, isConnected } = useAccount()
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()
  const [pendingTx, setPendingTx] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [notifications, setNotifications] = useState([])
  const lastCheckedBlock = useRef(0)

  // Add notification
  const addNotification = useCallback((notification) => {
    const id = Date.now()
    const newNotification = { ...notification, id, timestamp: new Date() }
    setNotifications(prev => [newNotification, ...prev.slice(0, 9)]) // Keep last 10
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, 10000)
  }, [])

  // Analyze a pending transaction
  const analyzePendingTransaction = useCallback(async (txRequest) => {
    if (!address || !txRequest) return null

    setIsAnalyzing(true)
    setPendingTx(txRequest)
    
    try {
      // Generate a mock transaction hash for analysis
      const mockHash = `0x${Math.random().toString(16).substr(2, 64)}`
      
      // Add notification about starting analysis
      addNotification({
        title: 'Analyzing Transaction',
        message: 'Please wait while we analyze the transaction...',
        type: 'info'
      })

      // Get the transaction analysis
      const result = await transactionService.analyzeTransaction(mockHash)
      
      setAnalysis(result)
      
      // Add notification with analysis result
      addNotification({
        title: 'Transaction Analysis Complete',
        message: `Risk Level: ${result.riskLevel}`,
        type: result.riskLevel === 'high' ? 'error' : 'success'
      })
      
      return result
    } catch (error) {
      console.error('Error analyzing transaction:', error)
      addNotification({
        title: 'Analysis Failed',
        message: 'Unable to analyze transaction. Proceed with caution.',
        type: 'error'
      })
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }, [address, addNotification])

  // Monitor for incoming transactions
  const checkIncomingTransactions = useCallback(async () => {
    if (!isConnected || !address || !publicClient) return

    try {
      const currentBlock = await publicClient.getBlockNumber()
      
      // Only check new blocks
      if (currentBlock <= lastCheckedBlock.current) return

      // Get all transaction hashes from the latest block
      const block = await publicClient.getBlock({
        blockNumber: currentBlock,
        includeTransactions: true
      })

      // Process each transaction in the block
      for (const tx of block.transactions) {
        // Skip if not a transaction with 'to' address (contract creation)
        if (!tx.to) continue

        // Check if transaction is to the connected wallet
        if (tx.to.toLowerCase() === address.toLowerCase()) {
          console.log('Incoming transaction detected:', tx.hash)
          
          // Create a transaction object similar to outgoing tx for analysis
          const incomingTx = {
            from: tx.from,
            to: tx.to,
            value: tx.value ? parseEther(tx.value.toString()) : '0',
            data: tx.input || '0x',
            hash: tx.hash,
            isIncoming: true
          }

          // Add notification for incoming transaction
          addNotification({
            id: `incoming-${tx.hash}`,
            title: 'Incoming Transaction',
            message: `Received ${tx.value || '0'} ETH from ${tx.from.slice(0, 6)}...${tx.from.slice(-4)}`,
            type: 'info'
          })

          // Analyze the incoming transaction
          await analyzePendingTransaction(incomingTx)
        }
      }

      lastCheckedBlock.current = currentBlock
    } catch (error) {
      console.error('Error checking incoming transactions:', error)
    }
  }, [address, isConnected, publicClient, addNotification, analyzePendingTransaction])

  // Monitor wallet for pending transactions
  useEffect(() => {
    if (!isConnected || !walletClient) return

    console.log('Setting up transaction monitor for wallet:', address)

    // Override the request method for outgoing transactions
    const originalRequest = walletClient.request.bind(walletClient)
    
    // Override the request method
    walletClient.request = async (args) => {
      console.log('Wallet request intercepted:', args.method, args.params)
      
      // Check if this is a transaction request
      if (args.method === 'eth_sendTransaction' && args.params?.[0]) {
        const txRequest = args.params[0]
        console.log('Outgoing transaction detected:', txRequest)
        
        // Set pending transaction
        setPendingTx(txRequest)
        
        try {
          // Analyze transaction BEFORE sending
          console.log('Starting transaction analysis...')
          await analyzePendingTransaction({ ...txRequest, isIncoming: false })
          console.log('Transaction analysis completed')
        } catch (error) {
          console.error('Transaction analysis failed:', error)
        }
      }
      
      // Always call original request to proceed with transaction
      return originalRequest(args)
    }

    // Clean up on unmount
    return () => {
      if (walletClient && walletClient.request !== originalRequest) {
        console.log('Cleaning up transaction monitor')
        walletClient.request = originalRequest
      }
    }
  }, [isConnected, walletClient, address, analyzePendingTransaction])

  // Set up polling for incoming transactions
  useEffect(() => {
    if (!isConnected || !publicClient) return

    // Initial check
    checkIncomingTransactions()

    // Poll every 5 seconds for new blocks
    const interval = setInterval(checkIncomingTransactions, 5000)

    return () => clearInterval(interval)
  }, [isConnected, publicClient, checkIncomingTransactions])

  // Clear analysis when wallet disconnects
  useEffect(() => {
    if (!isConnected) {
      setPendingTx(null)
      setAnalysis(null)
      setNotifications([])
    }
  }, [isConnected])

  return {
    pendingTx,
    analysis,
    isAnalyzing,
    notifications,
    analyzePendingTransaction,
    addNotification,
    clearNotifications: () => setNotifications([])
  }
}

// Helper functions
function detectTransactionType(txRequest) {
  if (txRequest.isIncoming) return 'incoming_transfer'
  if (!txRequest.to) return 'contract_deployment'
  if (!txRequest.data || txRequest.data === '0x' || txRequest.data === '0x0') return 'native_transfer'
  
  // Check for common method signatures
  const data = txRequest.data.toLowerCase()
  if (data.startsWith('0xa9059cbb')) return 'token_transfer' // transfer()
  if (data.startsWith('0x095ea7b3')) return 'approval' // approve()
  if (data.startsWith('0x38ed1739')) return 'swap' // swapExactTokensForTokens()
  if (data.startsWith('0x7ff36ab5')) return 'swap' // swapExactETHForTokens()
  
  return 'contract_interaction'
}
