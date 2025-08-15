'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'

const COLORS = {
  transaction: 'rgba(0, 255, 255, 0.7)', // Cyan
  contract: 'rgba(255, 0, 0, 0.7)',    // Red
  community: 'rgba(0, 255, 0, 0.7)',   // Green
  behavioral: 'rgba(255, 255, 0, 0.7)' // Yellow
}

export function RiskFactorsChart({ riskFactors, className = '' }) {
  if (!riskFactors) return null;

  const data = Object.entries(riskFactors)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: Math.round(value),
      color: COLORS[key],
    }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-2 bg-black border border-retro-green text-retro-green font-mono text-xs">
          <p className="label">{`${label} : ${payload[0].value} pts`}</p>
        </div>
      );
    }
    return null;
  };

  if (data.length === 0) {
    return (
      <div className={`card-base p-4 ${className}`}>
        <div className="text-center">
          <p className="text-2xl mb-2 text-retro-green">[✓]</p>
          <h4 className="font-bold text-base tracking-widest text-retro-green uppercase">No Risk Factors Detected</h4>
          <p className="text-xs text-retro-green/80 mt-1 font-mono">SYSTEM SCAN: ALL CLEAR</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`card-base p-4 ${className}`}>
      <h4 className="font-bold text-base tracking-widest uppercase text-retro-green mb-4">Risk Factor Breakdown</h4>
      
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="1 1" stroke="rgba(0, 255, 0, 0.1)" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(0, 255, 0, 0.7)', textTransform: 'uppercase' }} />
            <YAxis tick={{ fontSize: 10, fill: 'rgba(0, 255, 0, 0.7)' }} />
            <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(0, 255, 0, 0.1)'}} />
            <Bar dataKey="value" fill="#8884d8" barSize={20}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs uppercase font-mono">
        {data.map((item) => (
          <div key={item.name} className="flex items-center space-x-2">
            <div 
              className="w-2 h-2"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-retro-green/80">{item.name}: {item.value}pts</span>
          </div>
        ))}
      </div>
    </div>
  );
}
