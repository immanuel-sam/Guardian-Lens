'use client'

import { RiskBadge } from './RiskBadge'

export function RegistryList({ items = [], onSelect }) {
  if (!items?.length) {
    return (
      <div className="text-center text-[#8a8a8a] py-6">No recent reports</div>
    )
  }

  return (
    <div className="space-y-3">
      {items.map((r, i) => (
        <button key={i} className="w-full text-left card hover:bg-white/5" onClick={() => onSelect?.(r)}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RiskBadge level={r.riskLevel} />
              <div>
                <div className="text-sm text-[#8a8a8a]">{new Date(r.timestamp).toLocaleString()}</div>
                <div className="font-mono text-xs break-all">{r.txHash}</div>
              </div>
            </div>
            <div className="text-sm">By {r.reporter.slice(0,6)}...{r.reporter.slice(-4)}</div>
          </div>
        </button>
      ))}
    </div>
  )
}


