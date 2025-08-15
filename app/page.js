'use client'

import { useState, useEffect } from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useContractRead, useContractWrite, useWaitForTransaction, useNetwork, useSwitchNetwork } from 'wagmi'
import { Shield, AlertTriangle, CheckCircle, XCircle, Search, Upload, BarChart3, Play, Wifi, WifiOff } from 'lucide-react'
import { TransactionAnalyzer } from './components/TransactionAnalyzer'
import { RiskRegistry } from './components/RiskRegistry'
import { AppShell } from './components/AppShell'
import { Tabs } from './components/Tabs'
import { useTransactionMonitor } from './hooks/useTransactionMonitor'
import { useIncomingTransactionMonitor } from './hooks/useIncomingTransactionMonitor'
import { PhishingAlerts } from './components/PhishingAlerts'
import { TransactionInterceptor } from './components/TransactionInterceptor'
import { DemoSimulator } from './components/DemoSimulator'
import { NetworkStatus } from './components/NetworkStatus'
import { AutoNetworkDetection } from './components/AutoNetworkDetection'
import { transactionService } from './services/transactionService'

// Notification component for displaying alerts
function Notification({ message, type = 'info', onClose }) {
  const bgColor = {
    info: 'bg-blue-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
    success: 'bg-green-500'
  }[type] || 'bg-gray-500'

  return (
    <div className={`fixed bottom-4 right-4 p-4 rounded-lg shadow-lg text-white ${bgColor} flex items-center space-x-4 z-50`}>
      <div className="flex-1">{message}</div>
      <button onClick={onClose} className="text-white hover:text-gray-200">
        <XCircle size={20} />
      </button>
    </div>
  )
}

export default function Home() {
  const { isConnected } = useAccount()
  const { chain } = useNetwork()
  const { switchNetwork } = useSwitchNetwork()
  const [activeTab, setActiveTab] = useState('analyzer')
  const [txHash, setTxHash] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [notifications, setNotifications] = useState([])
  
  // Core Testnet Chain ID
  const CORE_TESTNET_ID = 1115
  const isOnCoreTestnet = chain?.id === CORE_TESTNET_ID

  // Add transaction monitoring
  const { 
    pendingTx, 
    analysis, 
    notifications: txNotifications, 
    isAnalyzing: isTxAnalyzing,
    analyzePendingTransaction 
  } = useTransactionMonitor()
  
  const { phishingAlerts, clearAlert } = useIncomingTransactionMonitor()
  
  // Track if we've shown the welcome notification
  const [hasShownWelcome, setHasShownWelcome] = useState(false)

  // Combine all notifications and show welcome message
  useEffect(() => {
    const allNotifications = [...txNotifications];
    
    // Show welcome notification on first load
    if (isConnected && !hasShownWelcome) {
      allNotifications.push({
        id: 'welcome',
        title: 'Guardian Lens Active',
        message: 'Transaction monitoring is now active. We\'ll alert you about any suspicious activity.',
        type: 'success'
      });
      setHasShownWelcome(true);
    }
    
    // Show transaction analysis status
    if (pendingTx && isTxAnalyzing) {
      allNotifications.push({
        id: 'tx-pending',
        title: 'Analyzing Transaction',
        message: 'Please wait while we analyze the transaction...',
        type: 'info'
      });
    }
    
    // Show analysis results
    if (analysis) {
      allNotifications.push({
        id: 'tx-analysis',
        title: `${analysis.level.toUpperCase()} Risk Transaction Detected`,
        message: analysis.explanation.substring(0, 100) + '...',
        type: analysis.level === 'high' || analysis.level === 'critical' ? 'error' : 'warning'
      });
    }
    
    // Show phishing alerts
    if (phishingAlerts.length > 0) {
      phishingAlerts.forEach(alert => {
        allNotifications.push({
          id: `phishing-${Date.now()}`,
          title: '⚠️ Phishing Attempt Detected',
          message: alert.message,
          type: 'error'
        });
      });
      clearAlert();
    }
    
    setNotifications(allNotifications);
  }, [txNotifications, pendingTx, analysis, isTxAnalyzing, phishingAlerts, clearAlert, isConnected, hasShownWelcome]);

  // Auto-hide notifications after 10 seconds, but keep critical ones longer
  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        setNotifications(prev => {
          // Don't auto-dismiss critical notifications
          if (prev.length > 0 && prev[0].type === 'error') {
            return prev;
          }
          return prev.slice(1);
        });
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [notifications]);

  // Fix hydration error
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAnalyze = async () => {
    if (!txHash.trim()) return
    
    setIsAnalyzing(true)
    try {
      const result = await transactionService.analyzeTransaction(txHash)
      setAnalysisResult(result)
    } catch (error) {
      console.error('Analysis failed:', error)
      setAnalysisResult({
        error: 'Failed to analyze transaction. Please check the hash and try again.'
      })
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSimulate = async (scenario) => {
    setIsAnalyzing(true);
    try {
      const result = await transactionService.simulateAnalysis(scenario);
      setAnalysisResult(result);
      setTxHash(result.txHash);
      setActiveTab('analyzer'); // Switch to analyzer tab to show results
    } catch (error) {
      console.error('Simulation failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!mounted) {
    return null // Prevent hydration mismatch
  }

  // Show connection prompt if wallet is not connected
  if (!isConnected) {
    return (
      <AppShell>
        <div className="min-h-screen bg-black text-green-400 p-4 font-mono flex flex-col items-center justify-center">
          <div className="text-center max-w-2xl p-8 border border-green-400 rounded-lg">
            <Shield size={48} className="mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-4">Welcome to Guardian Lens</h1>
            <p className="text-lg mb-8">Connect your wallet to start monitoring transactions and protecting your assets</p>
            <div className="flex justify-center">
              <ConnectButton />
            </div>
          </div>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="min-h-screen bg-black text-green-400 p-4 font-mono">
        {/* Notifications */}
        <div className="fixed bottom-4 right-4 space-y-2 z-50">
          {notifications.map(notification => (
            <div 
              key={notification.id}
              className={`p-4 rounded-lg shadow-lg ${
                notification.type === 'error' ? 'bg-red-500' : 
                notification.type === 'warning' ? 'bg-yellow-500' : 
                notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
              } text-white flex items-start space-x-3 max-w-md`}
            >
              <div className="flex-1">
                <h3 className="font-bold">{notification.title}</h3>
                <p className="text-sm">{notification.message}</p>
              </div>
              <button 
                onClick={() => setNotifications(notifications.filter(n => n.id !== notification.id))}
                className="text-white hover:text-gray-200"
                aria-label="Close notification"
              >
                <XCircle size={20} />
              </button>
            </div>
          ))}
        </div>

        <header className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-3xl font-bold">Guardian Lens</h1>
            <div className="flex items-center space-x-4">
              <NetworkStatus />
              <ConnectButton />
            </div>
          </div>
          <p className="text-green-300 flex items-center">
            <Wifi className="mr-2" size={16} /> 
            {chain ? `Connected to ${chain.name}` : 'Disconnected'}
          </p>
        </header>

        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-widest">
            Guardian Lens
          </h1>
          <p className="text-sm md:text-base text-retro-green max-w-2xl mx-auto uppercase tracking-wider">
            Your personal AI security expert for Web3. Analyze transactions, detect threats, and stay protected.
          </p>
        </div>

        <div className="flex flex-col items-center gap-8">
          <div className="border-2 border-retro-border bg-black p-4">
            <ConnectButton />
          </div>

          {isConnected && (
            <div className="flex items-center border-2 border-retro-border bg-black">
              <button
                onClick={() => setActiveTab('analyzer')}
                className={`px-6 py-2 text-sm font-bold uppercase tracking-wider transition-colors duration-200 focus:outline-none ${ 
                  activeTab === 'analyzer' 
                    ? 'bg-retro-primary text-black'
                    : 'text-retro-primary/70 hover:bg-retro-border'
                }`}
              >
                Transaction Analyzer
              </button>
              <button
                onClick={() => setActiveTab('demo')}
                className={`px-6 py-2 text-sm font-bold uppercase tracking-wider transition-colors duration-200 focus:outline-none border-l-2 border-retro-border ${ 
                  activeTab === 'demo' 
                    ? 'bg-retro-primary text-black'
                    : 'text-retro-primary/70 hover:bg-retro-border'
                }`}
              >
                Interactive Demo
              </button>
              <button
                onClick={() => setActiveTab('registry')}
                className={`px-6 py-2 text-sm font-bold uppercase tracking-wider transition-colors duration-200 focus:outline-none border-l-2 border-retro-border ${ 
                  activeTab === 'registry' 
                    ? 'bg-retro-primary text-black'
                    : 'text-retro-primary/70 hover:bg-retro-border'
                }`}
              >
                Risk Registry
              </button>
            </div>
          )}

          {!isConnected && (
            <div className="border-2 border-retro-yellow/50 bg-black p-4 text-center">
              <AlertTriangle className="w-6 h-6 text-retro-yellow mx-auto mb-2" />
              <p className="text-retro-yellow text-sm uppercase tracking-wider">
                Connect your wallet to access Guardian Lens features
              </p>
            </div>
          )}
        </div>

        <main>
          <Tabs activeTab={activeTab} onTabChange={setActiveTab} />
          
          <div className="mt-6">
            {activeTab === 'analyzer' && (
              <>
                {pendingTx && isTxAnalyzing && (
                  <div className="mb-4 p-4 bg-yellow-500/20 border-l-4 border-yellow-500 text-yellow-200">
                    <div className="flex items-center">
                      <div className="animate-pulse mr-2">🔍</div>
                      <div>
                        <p className="font-bold">Transaction Detected</p>
                        <p className="text-sm">Analyzing transaction for potential risks...</p>
                      </div>
                    </div>
                  </div>
                )}
                {analysis && (
                  <div className={`mb-6 p-4 ${
                    analysis.level === 'high' || analysis.level === 'critical' 
                      ? 'bg-red-500/20 border-l-4 border-red-500' 
                      : 'bg-yellow-500/20 border-l-4 border-yellow-500'
                  }`}>
                    <div className="flex items-start">
                      <div className="mr-2">
                        {analysis.level === 'high' || analysis.level === 'critical' ? '⚠️' : 'ℹ️'}
                      </div>
                      <div>
                        <p className="font-bold">
                          {analysis.level.toUpperCase()} Risk Transaction Detected
                        </p>
                        <p className="text-sm">{analysis.explanation}</p>
                        {analysis.reasons && analysis.reasons.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-semibold mb-1">Risk Factors:</p>
                            <ul className="text-xs space-y-1">
                              {analysis.reasons.map((reason, i) => (
                                <li key={i} className="flex items-start">
                                  <span className="mr-1">•</span>
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {analysis.txData && (
                          <div className="mt-3 pt-3 border-t border-white/10">
                            <button
                              onClick={() => {
                                setTxHash(analysis.txHash || '');
                                setAnalysisResult(analysis);
                                setActiveTab('analyzer');
                              }}
                              className="text-xs text-blue-400 hover:underline"
                            >
                              View full analysis details →
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                <TransactionAnalyzer 
                  txHash={txHash}
                  setTxHash={setTxHash}
                  analysisResult={analysisResult || analysis}
                  isAnalyzing={isAnalyzing || isTxAnalyzing}
                  onAnalyze={handleAnalyze}
                  onSimulate={handleSimulate}
                />
              </>
            )}
            {activeTab === 'demo' && (
              <DemoSimulator onSimulate={handleSimulate} isAnalyzing={isAnalyzing} />
            )}
            {activeTab === 'registry' && (
              <RiskRegistry 
                isOnCoreTestnet={isOnCoreTestnet}
                onSwitchNetwork={() => switchNetwork?.(CORE_TESTNET_ID)}
                currentChain={chain}
              />
            )}
          </div>
        </main>
      </div>
    </AppShell>
  );
}

// Transaction Analyzer Tab Component
function TransactionAnalyzerTab({ txHash, setTxHash, analysisResult, isAnalyzing, onAnalyze, onSimulate }) {
  return (
    <div className="border-2 border-retro-border bg-black p-6 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Search className="w-6 h-6 text-retro-primary" />
        <h3 className="text-xl font-bold uppercase tracking-wider">Transaction Analyzer</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-retro-green mb-2 uppercase tracking-wider">Transaction Hash</label>
          <input
            type="text"
            placeholder="0x1234567890abcdef..."
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            className="w-full bg-black border-2 border-retro-border text-retro-primary p-3 font-mono text-sm focus:border-retro-primary focus:outline-none"
          />
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing || !txHash.trim()}
            className="bg-retro-primary text-black px-6 py-3 font-bold uppercase tracking-wider hover:bg-retro-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isAnalyzing ? '>>> ANALYZING...' : '>>> ANALYZE TRANSACTION'}
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={() => onSimulate('safe')}
              disabled={isAnalyzing}
              className="border-2 border-green-500 text-green-400 px-4 py-3 font-bold uppercase tracking-wider hover:bg-green-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Demo Safe
            </button>
            <button
              onClick={() => onSimulate('phishing')}
              disabled={isAnalyzing}
              className="border-2 border-red-500 text-red-400 px-4 py-3 font-bold uppercase tracking-wider hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Demo Risk
            </button>
          </div>
        </div>
      </div>

      {analysisResult && (
        <div className="border-2 border-retro-border bg-black/50 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-bold text-retro-primary">ANALYSIS RESULT</h4>
            <div className={`px-3 py-1 border-2 font-bold text-xs uppercase tracking-wider ${
              analysisResult.riskLevel === 'low' ? 'border-green-500 text-green-400' :
              analysisResult.riskLevel === 'medium' ? 'border-yellow-500 text-yellow-400' :
              analysisResult.riskLevel === 'high' ? 'border-orange-500 text-orange-400' :
              'border-red-500 text-red-400'
            }`}>
              {analysisResult.riskLevel} RISK
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-retro-green">Risk Score:</span>
              <div className="text-retro-primary font-mono">{analysisResult.riskScore}/100</div>
            </div>
            <div>
              <span className="text-retro-green">Transaction Type:</span>
              <div className="text-retro-primary uppercase">{analysisResult.txData?.type || 'Unknown'}</div>
            </div>
            <div>
              <span className="text-retro-green">Gas Price:</span>
              <div className="text-retro-primary font-mono">{analysisResult.txData?.gasPrice || 'N/A'} Gwei</div>
            </div>
            <div>
              <span className="text-retro-green">Value:</span>
              <div className="text-retro-primary font-mono">{analysisResult.txData?.value || '0'} ETH</div>
            </div>
          </div>
          
          <div>
            <span className="text-retro-green">AI Analysis:</span>
            <div className="text-retro-primary mt-2 p-3 border border-retro-border bg-black/30">
              {analysisResult.explanation}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Interactive Demo Tab Component
function InteractiveDemoTab({ onSimulate, isAnalyzing }) {
  const [selectedScenario, setSelectedScenario] = useState('safe');
  
  const scenarios = {
    safe: {
      title: 'Safe Transaction',
      description: 'Standard ETH transfer to verified address',
      risk: 'low',
      color: 'green'
    },
    suspicious: {
      title: 'Suspicious Contract',
      description: 'Interaction with unverified smart contract',
      risk: 'medium',
      color: 'yellow'
    },
    phishing: {
      title: 'Phishing Attack',
      description: 'Malicious contract attempting token drain',
      risk: 'high',
      color: 'orange'
    },
    critical: {
      title: 'Critical Threat',
      description: 'Known malicious contract with exploit history',
      risk: 'critical',
      color: 'red'
    }
  };

  return (
    <div className="border-2 border-retro-border bg-black p-6 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="w-6 h-6 text-retro-primary" />
        <h3 className="text-xl font-bold uppercase tracking-wider">Interactive Demo</h3>
      </div>
      
      <p className="text-retro-green text-sm uppercase tracking-wider">
        Select a scenario to simulate real-time transaction analysis
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(scenarios).map(([key, scenario]) => (
          <button
            key={key}
            onClick={() => setSelectedScenario(key)}
            className={`p-4 border-2 text-left transition-all hover:bg-white/5 ${
              selectedScenario === key 
                ? 'border-retro-primary bg-retro-primary/10' 
                : 'border-retro-border'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-retro-primary">{scenario.title}</h4>
              <div className={`px-2 py-1 border text-xs font-bold uppercase tracking-wider ${
                scenario.color === 'green' ? 'border-green-500 text-green-400' :
                scenario.color === 'yellow' ? 'border-yellow-500 text-yellow-400' :
                scenario.color === 'orange' ? 'border-orange-500 text-orange-400' :
                'border-red-500 text-red-400'
              }`}>
                {scenario.risk}
              </div>
            </div>
            <p className="text-retro-green text-sm">{scenario.description}</p>
          </button>
        ))}
      </div>
      
      <button
        onClick={() => onSimulate(selectedScenario)}
        disabled={isAnalyzing}
        className="w-full bg-retro-primary text-black px-6 py-3 font-bold uppercase tracking-wider hover:bg-retro-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isAnalyzing ? '>>> SIMULATING...' : '>>> RUN SIMULATION'}
      </button>
    </div>
  );
}

// Risk Registry Tab Component
function RiskRegistryTab({ isOnCoreTestnet, onSwitchNetwork, currentChain }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  
  // Mock registry data
  const mockReports = [
    {
      id: 1,
      txHash: '0x1234567890abcdef1234567890abcdef12345678',
      riskLevel: 'critical',
      timestamp: new Date(Date.now() - 3600000),
      reporter: '0xabcd1234567890abcdef1234567890abcdef1234',
      description: 'Malicious contract draining user funds',
      verified: true
    },
    {
      id: 2,
      txHash: '0xabcdef1234567890abcdef1234567890abcdef12',
      riskLevel: 'high',
      timestamp: new Date(Date.now() - 7200000),
      reporter: '0x9876543210fedcba9876543210fedcba98765432',
      description: 'Phishing attempt targeting wallet signatures',
      verified: true
    },
    {
      id: 3,
      txHash: '0x9876543210fedcba9876543210fedcba98765432',
      riskLevel: 'medium',
      timestamp: new Date(Date.now() - 10800000),
      reporter: '0x5555666677778888999900001111222233334444',
      description: 'Suspicious gas price manipulation',
      verified: false
    }
  ];

  const filteredReports = mockReports.filter(report => 
    report.txHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="border-2 border-retro-border bg-black p-6 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <BarChart3 className="w-6 h-6 text-retro-primary" />
        <h3 className="text-xl font-bold uppercase tracking-wider">Risk Registry</h3>
      </div>
      
      {/* Network Warning */}
      {!isOnCoreTestnet && (
        <div className="border-2 border-retro-yellow/50 bg-retro-yellow/5 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <WifiOff className="w-6 h-6 text-retro-yellow" />
            <div>
              <h4 className="font-bold text-retro-yellow uppercase tracking-wider">Network Required</h4>
              <p className="text-retro-yellow/80 text-sm">
                Risk Registry is only available on Core Testnet
              </p>
              <p className="text-retro-green/60 text-xs mt-1">
                Current network: {currentChain?.name || 'Unknown'}
              </p>
            </div>
          </div>
          <button
            onClick={onSwitchNetwork}
            className="bg-retro-yellow text-black px-6 py-2 font-bold uppercase tracking-wider hover:bg-retro-yellow/80 transition-all flex items-center gap-2"
          >
            <Wifi className="w-4 h-4" />
            Switch to Core Testnet
          </button>
        </div>
      )}
      
      {/* Registry Content */}
      <div className={`space-y-4 ${!isOnCoreTestnet ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="flex items-center gap-3 mb-2">
          <Wifi className={`w-4 h-4 ${isOnCoreTestnet ? 'text-green-400' : 'text-red-400'}`} />
          <span className={`text-xs uppercase tracking-wider ${isOnCoreTestnet ? 'text-green-400' : 'text-red-400'}`}>
            {isOnCoreTestnet ? 'Connected to Core Testnet' : 'Not Connected to Core Testnet'}
          </span>
        </div>
        
        <input
          type="text"
          placeholder="Search reports..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-black border-2 border-retro-border text-retro-primary p-3 font-mono text-sm focus:border-retro-primary focus:outline-none"
          disabled={!isOnCoreTestnet}
        />
        
        <div className="grid grid-cols-1 gap-3">
          {isOnCoreTestnet ? (
            filteredReports.map((report) => (
              <button
                key={report.id}
                onClick={() => setSelectedReport(report)}
                className="w-full text-left border-2 border-retro-border p-4 hover:bg-white/5 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`px-2 py-1 border text-xs font-bold uppercase tracking-wider ${
                      report.riskLevel === 'critical' ? 'border-red-500 text-red-400' :
                      report.riskLevel === 'high' ? 'border-orange-500 text-orange-400' :
                      report.riskLevel === 'medium' ? 'border-yellow-500 text-yellow-400' :
                      'border-green-500 text-green-400'
                    }`}>
                      {report.riskLevel}
                    </div>
                    {report.verified && (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    )}
                  </div>
                  <div className="text-retro-green text-xs">
                    {report.timestamp.toLocaleString()}
                  </div>
                </div>
                <div className="font-mono text-sm text-retro-primary mb-1">
                  {report.txHash.slice(0, 20)}...
                </div>
                <div className="text-retro-green text-sm">
                  {report.description}
                </div>
                <div className="text-retro-green/60 text-xs mt-2">
                  Reported by: {report.reporter.slice(0, 10)}...
                </div>
              </button>
            ))
          ) : (
            <div className="border-2 border-retro-border/30 p-8 text-center">
              <WifiOff className="w-12 h-12 text-retro-border/50 mx-auto mb-3" />
              <p className="text-retro-border/70 text-sm uppercase tracking-wider">
                Reports available after connecting to Core Testnet
              </p>
            </div>
          )}
        </div>
      </div>

      {selectedReport && (
        <div className="border-2 border-retro-primary bg-black/50 p-4 space-y-3">
          <h4 className="text-lg font-bold text-retro-primary">REPORT DETAILS</h4>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-retro-green">Transaction Hash:</span>
              <div className="text-retro-primary font-mono break-all">{selectedReport.txHash}</div>
            </div>
            <div>
              <span className="text-retro-green">Risk Level:</span>
              <div className="text-retro-primary uppercase">{selectedReport.riskLevel}</div>
            </div>
            <div>
              <span className="text-retro-green">Description:</span>
              <div className="text-retro-primary">{selectedReport.description}</div>
            </div>
            <div>
              <span className="text-retro-green">Reporter:</span>
              <div className="text-retro-primary font-mono">{selectedReport.reporter}</div>
            </div>
            <div>
              <span className="text-retro-green">Status:</span>
              <div className="text-retro-primary">
                {selectedReport.verified ? 'Verified ✓' : 'Pending Verification'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
