'use client'

import { useState } from 'react'
import { useAccount, useContractWrite, useWaitForTransaction } from 'wagmi'
import { Shield, AlertTriangle, CheckCircle, XCircle, Search, Upload, Copy, ExternalLink } from 'lucide-react'
import { RiskGauge } from './RiskGauge'
import { TxSummaryCard } from './TxSummaryCard'
import { AIExplanationCard } from './AIExplanationCard'
import { RiskFactorsChart } from './RiskFactorsChart'
import { CommunityTrustScore } from './CommunityTrustScore'
import { Tabs } from './Tabs'
import { Skeleton } from './Skeleton'
import { Toast } from './Toast'
import { RiskBadge } from './RiskBadge'

export function TransactionAnalyzer({ 
  txHash, 
  setTxHash, 
  analysisResult, 
  isAnalyzing, 
  onAnalyze, 
  onSimulate 
}) {
  const { isConnected } = useAccount()
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState(null)
  const [history, setHistory] = useState(() => {
    if (typeof window === 'undefined') return []
    try { return JSON.parse(localStorage.getItem('gl_recent_scans') || '[]') } catch { return [] }
  })

  // Contract interaction for reporting risks
  const { write: reportRisk, data: reportData } = useContractWrite({
    address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS,
    abi: [
      {
        "inputs": [
          { "internalType": "bytes32", "name": "_txHash", "type": "bytes32" },
          { "internalType": "uint8", "name": "_riskLevel", "type": "uint8" }
        ],
        "name": "addRisk",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    functionName: 'addRisk',
  })

  const { isLoading: isReporting } = useWaitForTransaction({
    hash: reportData?.hash,
  })

  const handleCopyHash = async () => {
    if (analysisResult?.txHash) {
      try {
        await navigator.clipboard.writeText(analysisResult.txHash)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        console.error('Copy failed:', err)
      }
    }
  }

  const handleReportRisk = () => {
    if (!analysisResult || !isConnected) return

    const riskLevelMap = {
      'low': 0,
      'medium': 1,
      'high': 2,
      'critical': 3
    }

    const riskLevel = riskLevelMap[analysisResult.level] || 0
    const txHashBytes = analysisResult.txHash

    reportRisk({
      args: [txHashBytes, riskLevel],
    })
    setToast({ type: 'success', message: 'Risk reported (mock). Integrate on-chain later.' })
  }

  const openExplorer = () => {
    if (analysisResult?.txHash) {
      window.open(`https://scan.test.btcs.network/tx/${analysisResult.txHash}`, '_blank')
    }
  }

  return (
    <div className="space-y-8">
      {/* Input Section */}
      <div className="card">
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <input
            id="txHash"
            type="text"
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            placeholder="Enter transaction hash (e.g., 0x...)"
            className="input-field flex-grow"
            disabled={isAnalyzing}
          />
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing || !txHash.trim()}
            className="btn-retro-primary w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing && !analysisResult ? (
              <div className="flex justify-between items-center text-xs uppercase">
                <div className="w-5 h-5 border-2 border-retro-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="text-retro-green/80">Analyzing...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Search className="w-5 h-5" />
                <span>Analyze</span>
              </div>
            )}
          </button>
        </div>
        <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-retro-border"></div>
            <span className="flex-shrink mx-4 text-retro-green/60 text-xs uppercase">Or</span>
            <div className="flex-grow border-t border-retro-border"></div>
        </div>
        <button
            onClick={onSimulate}
            disabled={isAnalyzing}
            className="w-full btn-retro-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center justify-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Simulate a Demo Transaction</span>
            </div>
        </button>
      </div>

      {/* Analysis Loading State */}
      {isAnalyzing && !analysisResult && (
        <div className="card-retro text-center py-10">
          <div className="flex justify-between items-center text-xs uppercase">
            <div className="w-6 h-6 border-2 border-retro-primary border-t-transparent rounded-full animate-spin"></div>
            <span className="text-retro-green/80">Analyzing transaction, please wait...</span>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {analysisResult && (
        <div className="space-y-4">
          {analysisResult.error ? (
            <div className="card-retro p-4">
              <div className="flex items-center space-x-3">
                <XCircle className="w-6 h-6 text-retro-red" />
                <div>
                  <h3 className="font-bold text-base tracking-widest">Analysis Failed</h3>
                  <p className="text-xs text-retro-red/80 mt-1">{analysisResult.error}</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Main Result Card */}
              <div className="card-retro">
                <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-6">
                  <div>
                    <h2 className="text-lg font-bold tracking-widest">Transaction Analysis</h2>
                    <div className="flex items-center space-x-3 mt-2">
                      <div className="mt-3 space-y-4 text-sm text-retro-green">
                        {analysisResult.txHash}
                      </div>
                      <Copy className="w-4 h-4 text-retro-green/70 cursor-pointer hover:text-retro-primary" onClick={handleCopyHash} />
                      <ExternalLink className="w-4 h-4 text-retro-green/70 cursor-pointer hover:text-retro-primary" onClick={openExplorer} />
                    </div>
                  </div>
                  <RiskBadge level={analysisResult.level} size="lg" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  <div className="lg:col-span-1">
                    <RiskGauge score={analysisResult.score} />
                  </div>
                  <div className="lg:col-span-2 space-y-4">
                    <TxSummaryCard tx={{
                      type: analysisResult.txData.type,
                      value: analysisResult.txData.value,
                      from: analysisResult.txData.from,
                      to: analysisResult.txData.to,
                      method: analysisResult.txData.methodName
                    }} />
                    <AIExplanationCard explanation={analysisResult.explanation} reasons={analysisResult.reasons || []} />
                  </div>
                </div>
              </div>

              {/* Advanced Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <RiskFactorsChart riskFactors={analysisResult.riskFactors} />
                {analysisResult.communityTrust && (
                  <CommunityTrustScore 
                    trustScore={analysisResult.communityTrust?.score} 
                    contractAddress={analysisResult.txData?.contractAddress || analysisResult.txData?.to}
                  />
                )}
              </div>

              {/* Report Risk */}
              {isConnected && (
                <div className="card-retro">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-base tracking-widest">Contribute to Community Safety</h3>
                      <p className="text-xs text-retro-green/80 mt-1">
                        Report this transaction's risk level to help protect other users.
                      </p>
                    </div>
                    <button
                      onClick={handleReportRisk}
                      disabled={isReporting}
                      className="btn-retro-secondary w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isReporting ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-4 h-4 border-2 border-retro-secondary border-t-transparent rounded-full animate-spin"></div>
                          <span>Reporting...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Shield className="w-5 h-5" />
                          <span>Report Risk</span>
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
