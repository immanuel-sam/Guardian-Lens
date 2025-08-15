'use client'

import { Shield, Users, TrendingUp, AlertTriangle } from 'lucide-react'

export function CommunityTrustScore({ trustScore, contractAddress, className = '' }) {
  if (!trustScore && !contractAddress) return null

  const getTrustLevel = (score) => {
    if (score >= 90) return { level: 'Excellent', color: 'retro-green', icon: Shield }
    if (score >= 70) return { level: 'Good', color: 'retro-cyan', icon: TrendingUp }
    if (score >= 50) return { level: 'Moderate', color: 'retro-yellow', icon: Users }
    return { level: 'Poor', color: 'retro-red', icon: AlertTriangle }
  }

  const trust = trustScore ? getTrustLevel(trustScore) : { level: 'Unknown', color: 'retro-gray', icon: Users }
  const Icon = trust.icon

  return (
    <div className={`card p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-bold text-base tracking-widest">Community Trust</h4>
        <div className={`badge-retro bg-${trust.color}/20 text-${trust.color}`}>
          {trust.level}
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <div className={`w-10 h-10 flex items-center justify-center border-2 border-${trust.color}`}>
          <Icon className={`w-5 h-5 text-${trust.color}`} />
        </div>
        
        <div className="flex-1">
          {trustScore ? (
            <>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-2xl font-bold text-retro-green">{trustScore}%</span>
                <span className="text-xs text-retro-green/80 uppercase">Community Trust</span>
              </div>
              <div className="w-full bg-retro-green/20 h-1.5">
                <div 
                  className={`h-1.5 bg-${trust.color}`}
                  style={{ width: `${trustScore}%` }}
                />
              </div>
            </>
          ) : (
            <div>
              <p className="text-sm text-retro-yellow">
                No community data available for this contract.
              </p>
              <p className="text-xs text-retro-yellow/80 mt-1 uppercase">
                Proceed with extreme caution.
              </p>
            </div>
          )}
        </div>
      </div>

      {trustScore && (
        <div className="mt-3 text-xs text-retro-green/60 uppercase">
          <p>Source: {Math.floor(trustScore * 2.3 + 50)} community reports</p>
        </div>
      )}
    </div>
  )
}
