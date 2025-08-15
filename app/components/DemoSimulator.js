'use client'

import { useState } from 'react';
import { Play } from 'lucide-react';
import { RiskBadge } from './RiskBadge';

const demoScenarios = {
  safe: { title: 'Safe Transfer', risk: 'low' },
  swap: { title: 'DEX Swap', risk: 'medium' },
  approval: { title: 'High-Risk Approval', risk: 'high' },
  suspicious: { title: 'Malicious Contract', risk: 'critical' },
};

export function DemoSimulator({ onSimulate, isAnalyzing }) {
  const [selectedDemo, setSelectedDemo] = useState('safe');

  const handleSimulate = () => {
    onSimulate(selectedDemo);
  };

  return (
    <div className="card max-w-lg mx-auto space-y-6">
      <div>
        <h3 className="text-lg font-bold tracking-widest mb-2">Interactive Demo</h3>
        <p className="text-xs text-retro-green/80 mb-6 uppercase">Select a scenario to see Guardian Lens in action.</p>
      </div>

      {/* Segmented Control for Demo Selection */}
      <div className="flex items-center p-1 bg-gray-100 rounded-lg max-w-md mx-auto">
        <select 
          id="scenario"
          value={selectedDemo}
          onChange={(e) => setSelectedDemo(e.target.value)}
          className="input-field w-full appearance-none bg-no-repeat bg-right pr-8" 
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%2300ff00' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1em' }}
        >
          {Object.entries(demoScenarios).map(([key, { title, risk }]) => (
            <option key={key} value={key}>{title}</option>
          ))}
        </select>
      </div>

      {/* Selected Demo Info */}
      <div className="flex items-center justify-center gap-4">
        <span className="text-sm text-foreground-muted">Simulating a transaction with:</span>
        <RiskBadge level={demoScenarios[selectedDemo].risk} />
      </div>

      <button 
        onClick={handleSimulate}
        disabled={isAnalyzing}
        className="w-full btn-retro-primary mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isAnalyzing ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="w-5 h-5 border-2 border-black rounded-full border-t-transparent animate-spin"></div>
            <span>Simulating...</span>
          </div>
        ) : (
          <div className="flex items-center justify-center space-x-2">
            <Play className="w-5 h-5" />
            <span>Simulate Transaction</span>
          </div>
        )}
      </button>
    </div>
  );
}
