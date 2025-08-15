'use client'

import { X, AlertTriangle, Shield, Info } from 'lucide-react'

export function PhishingAlerts({ alerts, onClearAlert }) {
  if (!alerts || alerts.length === 0) return null

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 border-red-500/50 text-red-300'
      case 'high': return 'bg-orange-500/20 border-orange-500/50 text-orange-300'
      case 'medium': return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300'
      default: return 'bg-blue-500/20 border-blue-500/50 text-blue-300'
    }
  }

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
      case 'high': return AlertTriangle
      case 'medium': return Shield
      default: return Info
    }
  }

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
      {alerts.map((alert) => {
        const Icon = getSeverityIcon(alert.severity)
        return (
          <div
            key={alert.id}
            className={`p-4 rounded-lg border backdrop-blur-sm ${getSeverityColor(alert.severity)} animate-in slide-in-from-right duration-300`}
          >
            <div className="flex items-start gap-3">
              <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm">{alert.title}</div>
                <div className="text-xs mt-1 opacity-90">{alert.message}</div>
                {alert.txHash && (
                  <div className="text-xs mt-2 font-mono opacity-70">
                    Tx: {alert.txHash.slice(0, 10)}...
                  </div>
                )}
                {alert.details && (
                  <div className="text-xs mt-2 opacity-80">{alert.details}</div>
                )}
              </div>
              <button
                onClick={() => onClearAlert(alert.id)}
                className="text-white/60 hover:text-white/80 flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
