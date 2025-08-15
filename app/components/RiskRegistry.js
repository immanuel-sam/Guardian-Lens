'use client'

import { useState } from 'react'
import { useAccount, useNetwork, useSwitchNetwork } from 'wagmi'
import { Search, AlertTriangle, Shield, BarChart3, ExternalLink, WifiOff } from 'lucide-react'
import { RiskBadge } from './RiskBadge'

const CORE_CHAIN_ID = 1114 // Core Testnet Chain ID

function WrongNetworkMessage({ onSwitch, isSwitching }) {
  return (
    <div className="card text-center py-12">
      <WifiOff className="w-12 h-12 mx-auto text-foreground-muted" />
      <h3 className="mt-4 text-lg font-semibold text-foreground">Incorrect Network</h3>
      <p className="mt-2 text-sm text-foreground-muted max-w-md mx-auto">
        The Risk Registry is only available on the Core Testnet. Please switch your network to proceed.
      </p>
      <button onClick={onSwitch} disabled={isSwitching} className="btn-primary mt-6">
        {isSwitching ? 'Switching...' : 'Switch to Core Testnet'}
      </button>
    </div>
  )
}

export function RiskRegistry() {
  const { isConnected } = useAccount()
  const { chain } = useNetwork()
  const { switchNetwork, isLoading: isSwitching } = useSwitchNetwork()

  const [searchHash, setSearchHash] = useState('')
  const [searchResult, setSearchResult] = useState(null)
  const [isSearching, setIsSearching] = useState(false)

  // Mock community reports - in production this would come from blockchain events
  const mockReports = [
    {
      txHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      riskLevel: 'high',
      reporter: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
      timestamp: Date.now() - 86400000, // 1 day ago
      description: 'Suspicious contract interaction with unverified contract',
    },
    {
      txHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
      riskLevel: 'critical',
      reporter: '0x1234567890123456789012345678901234567890',
      timestamp: Date.now() - 172800000, // 2 days ago
      description: 'High value transfer to unknown address with zero gas price',
    },
  ]

  const handleSearch = async () => {
    if (!searchHash.trim()) return

    setIsSearching(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const found = mockReports.find((report) => report.txHash.toLowerCase() === searchHash.toLowerCase())
      setSearchResult(found || { notFound: true })
    } catch (error) {
      console.error('Search failed:', error)
      setSearchResult({ error: 'Search failed' })
    } finally {
      setIsSearching(false)
    }
  }

  const formatDate = (timestamp) => new Date(timestamp).toLocaleDateString()

  const openExplorer = (hash) => window.open(`https://scan.test.btcs.network/tx/${hash}`, '_blank')

  const isWrongNetwork = isConnected && chain?.id !== CORE_CHAIN_ID

  if (isWrongNetwork) {
    return <WrongNetworkMessage onSwitch={() => switchNetwork?.(CORE_CHAIN_ID)} isSwitching={isSwitching} />
  }

  return (
    <div className="space-y-10">
      {/* Search Section */}
      <section>
        <h2 class="text-xl font-semibold text-foreground mb-4">Check Transaction in Registry</h2>
        <div className="flex items-center gap-2 p-2 bg-gray-100 border border-gray-200 rounded-lg">
          <Search className="w-5 h-5 text-gray-400 ml-2" />
          <input
            type="text"
            value={searchHash}
            onChange={(e) => setSearchHash(e.target.value)}
            placeholder="Enter transaction hash (e.g., 0x123...)"
            className="input-base w-full bg-transparent"
            disabled={isSearching}
          />
          <button onClick={handleSearch} disabled={isSearching || !searchHash.trim()} className="btn-primary">
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* Search Results */}
        {searchResult && (
          <div className="mt-6">
            {searchResult.notFound ? (
              <div className="card-info flex items-center gap-4">
                <Shield className="w-6 h-6 text-green-500" />
                <div>
                  <h4 className="font-semibold text-foreground">No Risk Reports Found</h4>
                  <p className="text-sm text-foreground-muted">This transaction has not been reported as risky.</p>
                </div>
              </div>
            ) : searchResult.error ? (
              <div className="card-error flex items-center gap-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <div>
                  <h4 className="font-semibold text-foreground">Search Failed</h4>
                  <p className="text-sm text-foreground-muted">{searchResult.error}</p>
                </div>
              </div>
            ) : (
              <div className="card-error">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-foreground">Risk Report Found</h4>
                      <RiskBadge level={searchResult.riskLevel} />
                    </div>
                    <p className="text-sm text-foreground-muted mb-3">{searchResult.description}</p>
                    <div className="text-xs text-foreground-muted space-y-1">
                      <p><b>Reported by:</b> {searchResult.reporter.slice(0, 6)}...{searchResult.reporter.slice(-4)}</p>
                      <p><b>Date:</b> {formatDate(searchResult.timestamp)}</p>
                    </div>
                  </div>
                  <button onClick={() => openExplorer(searchResult.txHash)} className="btn-icon" title="View on explorer">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Community Reports & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2">
          <h2 class="text-xl font-semibold text-foreground mb-4">Recent Community Reports</h2>
          <div className="space-y-4">
            {mockReports.map((report, index) => (
              <div key={index} className="card-base flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <RiskBadge level={report.riskLevel} />
                    <span className="text-xs text-foreground-muted">{formatDate(report.timestamp)}</span>
                  </div>
                  <p className="text-sm text-foreground mb-2">{report.description}</p>
                  <p className="text-xs font-mono text-foreground-muted">{report.txHash.slice(0, 12)}...{report.txHash.slice(-8)}</p>
                </div>
                <button onClick={() => openExplorer(report.txHash)} className="btn-icon" title="View on explorer">
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 class="text-xl font-semibold text-foreground mb-4">At a Glance</h2>
          <div className="card-base space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground-muted">Total Reports</span>
              <span className="text-lg font-semibold text-foreground">{mockReports.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground-muted">Critical Risks</span>
              <span className="font-semibold text-security-high">{mockReports.filter(r => r.riskLevel === 'critical').length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground-muted">High Risks</span>
              <span className="font-semibold text-security-medium">{mockReports.filter(r => r.riskLevel === 'high').length}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
