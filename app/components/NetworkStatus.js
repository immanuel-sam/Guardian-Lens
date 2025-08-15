'use client'

import { useNetwork } from 'wagmi';
import { getContractAddress } from '../lib/core';

export function NetworkStatus() {
  const { chain } = useNetwork();

  if (!chain) return null;

  const isSupported = !!getContractAddress(chain.id);

  return (
    <div className="flex items-center justify-center gap-3 py-2 px-4 bg-black border border-retro-green/30 text-xs uppercase tracking-widest">
      <span className={`w-2 h-2 animate-pulse ${isSupported ? 'bg-retro-green' : 'bg-retro-yellow'}`}></span>
      <span className="text-retro-green/70">
        SYSTEM LINK: <span className="font-bold text-retro-green">{chain.name}</span>
      </span>
    </div>
  );
}
