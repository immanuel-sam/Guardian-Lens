'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Shield } from 'lucide-react'

export function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-retro-background font-mono relative overflow-hidden">
      {/* CRT scanline effect */}
      <div className="absolute inset-0 pointer-events-none z-50" style={{ background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%' }}></div>
      
      <div className="relative z-10">
        <header className="border-b-2 border-retro-border px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-3">
                <Shield className="w-6 h-6 text-retro-primary" />
                <h1 className="text-lg font-bold tracking-widest">GUARDIAN LENS</h1>
              </div>
              <ConnectButton />
            </div>
          </div>
        </header>

        {children}

        <footer className="border-t-2 border-retro-border mt-12">
          <div className="max-w-5xl mx-auto py-4 px-4 sm:px-6 lg:px-8 text-center text-xs text-retro-green/60 uppercase">
            <p>&copy; {new Date().getFullYear()} GUARDIAN LENS // SYSTEM ONLINE</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
