'use client'

import { useState, useEffect } from 'react'
import { AlertTriangle, Shield, CheckCircle, XCircle, Clock, Bell } from 'lucide-react'
import { useTransactionMonitor } from '../hooks/useTransactionMonitor'
import { RiskBadge } from './RiskBadge'
import { AIExplanationCard } from './AIExplanationCard'

export function TransactionInterceptor() {
  const { 
    pendingTx, 
    analysis, 
    isAnalyzing, 
    notifications,
    clearNotifications 
  } = useTransactionMonitor()

  const [showInterceptor, setShowInterceptor] = useState(false)

  // Show interceptor when there's a pending transaction
  useEffect(() => {
    if (pendingTx && analysis) {
      setShowInterceptor(true)
    }
  }, [pendingTx, analysis])

  const handleProceed = () => {
    setShowInterceptor(false)
    // Transaction will proceed automatically
  }

  const handleCancel = () => {
    setShowInterceptor(false)
    // In a real implementation, you'd cancel the transaction
  }

  if (!showInterceptor && notifications.length === 0) return null

  return (
    <>
      {/* Real-time Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg shadow-lg border-l-4 bg-white animate-slide-in ${
              notification.color === 'red' ? 'border-red-500' :
              notification.color === 'orange' ? 'border-orange-500' :
              notification.color === 'yellow' ? 'border-yellow-500' :
              'border-green-500'
            }`}
          >
            <div className="flex items-start space-x-3">
              <Bell className={`w-5 h-5 mt-0.5 ${
                notification.color === 'red' ? 'text-red-600' :
                notification.color === 'orange' ? 'text-orange-600' :
                notification.color === 'yellow' ? 'text-yellow-600' :
                'text-green-600'
              }`} />
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 text-sm">
                  {notification.title}
                </h4>
                <p className="text-gray-600 text-xs mt-1">
                  {notification.message}
                </p>
                <div className="flex items-center justify-between mt-2">
                  {notification.riskLevel && (
                    <RiskBadge level={notification.riskLevel} size="sm" />
                  )}
                  <span className="text-xs text-gray-400">
                    {notification.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Transaction Interceptor Modal */}
      {showInterceptor && analysis && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    analysis.riskLevel === 'critical' ? 'bg-red-100' :
                    analysis.riskLevel === 'high' ? 'bg-orange-100' :
                    analysis.riskLevel === 'medium' ? 'bg-yellow-100' :
                    'bg-green-100'
                  }`}>
                    {analysis.riskLevel === 'critical' || analysis.riskLevel === 'high' ? (
                      <AlertTriangle className={`w-6 h-6 ${
                        analysis.riskLevel === 'critical' ? 'text-red-600' : 'text-orange-600'
                      }`} />
                    ) : (
                      <Shield className={`w-6 h-6 ${
                        analysis.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                      }`} />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Transaction Security Analysis
                    </h3>
                    <p className="text-sm text-gray-600">
                      Review this transaction before signing
                    </p>
                  </div>
                </div>
                <RiskBadge level={analysis.riskLevel} />
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* AI Explanation */}
              <AIExplanationCard 
                explanation={analysis.explanation}
                reasons={[
                  `Transaction Type: ${analysis.txData.type}`,
                  `Risk Score: ${analysis.riskScore}/100`,
                  `Gas Price: ${analysis.txData.gasPrice} Gwei`
                ]}
              />

              {/* Transaction Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Transaction Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">To:</span>
                    <div className="font-mono text-gray-900 break-all">
                      {analysis.txData.to || 'Contract Creation'}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Value:</span>
                    <div className="font-mono text-gray-900">
                      {analysis.txData.value} ETH
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Gas Limit:</span>
                    <div className="font-mono text-gray-900">
                      {analysis.txData.gasLimit}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <div className="text-gray-900 capitalize">
                      {analysis.txData.type.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Risk Indicators */}
              {analysis.riskLevel !== 'low' && (
                <div className={`p-4 rounded-lg border ${
                  analysis.riskLevel === 'critical' ? 'bg-red-50 border-red-200' :
                  analysis.riskLevel === 'high' ? 'bg-orange-50 border-orange-200' :
                  'bg-yellow-50 border-yellow-200'
                }`}>
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                      analysis.riskLevel === 'critical' ? 'text-red-600' :
                      analysis.riskLevel === 'high' ? 'text-orange-600' :
                      'text-yellow-600'
                    }`} />
                    <div>
                      <h5 className={`font-medium ${
                        analysis.riskLevel === 'critical' ? 'text-red-800' :
                        analysis.riskLevel === 'high' ? 'text-orange-800' :
                        'text-yellow-800'
                      }`}>
                        {analysis.riskLevel === 'critical' ? 'Critical Risk Detected' :
                         analysis.riskLevel === 'high' ? 'High Risk Detected' :
                         'Medium Risk Detected'}
                      </h5>
                      <p className={`text-sm ${
                        analysis.riskLevel === 'critical' ? 'text-red-700' :
                        analysis.riskLevel === 'high' ? 'text-orange-700' :
                        'text-yellow-700'
                      }`}>
                        Please review the transaction details carefully before proceeding.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Analysis completed in real-time
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel Transaction
                  </button>
                  <button
                    onClick={handleProceed}
                    className={`px-4 py-2 text-white rounded-lg transition-colors ${
                      analysis.riskLevel === 'critical' 
                        ? 'bg-red-600 hover:bg-red-700' 
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {analysis.riskLevel === 'critical' ? 'Proceed Anyway' : 'Sign Transaction'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
