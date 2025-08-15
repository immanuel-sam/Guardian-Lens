'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function AIExplanationCard({ explanation, reasons = [], loading = false }) {
  const [open, setOpen] = useState(true);

  if (loading) {
    return (
      <div className="space-y-3 p-4 card-base">
        <div className="h-4 bg-retro-green/10 rounded w-1/3 animate-pulse"></div>
        <div className="h-12 bg-retro-green/10 rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="card-base" role="region" aria-label="AI-powered Explanation">
      <h3 className="text-base font-bold text-retro-green tracking-widest uppercase">AI Explanation</h3>
      <p className="text-sm text-retro-green/80 mt-2 mb-4 font-mono leading-relaxed">{explanation}</p>
      
      {reasons.length > 0 && (
        <div className="border-t border-retro-green/20 pt-3">
          <button 
            onClick={() => setOpen(!open)} 
            className="flex items-center justify-between w-full text-sm font-bold text-retro-green/70 hover:text-retro-green uppercase tracking-wider"
            aria-expanded={open}
          >
            <span>Key Factors</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <ul className="font-mono text-sm text-retro-green/80 mt-2 pl-4 space-y-1 list-['>_']">
              {reasons.map((r, i) => (
                <li key={i} className="pl-2">{r}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}


