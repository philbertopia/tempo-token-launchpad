'use client';

import { useState, useEffect } from 'react';
import { BrowserProvider } from 'ethers';
import WalletConnect from '@/components/WalletConnect';
import TokenCreationForm from '@/components/TokenCreationForm';
import TransactionHistory from '@/components/TransactionHistory';
import type { CreatedToken } from '@/types/token';

export default function Home() {
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [signer, setSigner] = useState<any>(null);
  const [refreshHistory, setRefreshHistory] = useState(0);
  const [mintingRefreshTrigger, setMintingRefreshTrigger] = useState(0);

  useEffect(() => {
    if (walletAddress && typeof window !== 'undefined' && window.ethereum) {
      const provider = new BrowserProvider(window.ethereum);
      provider.getSigner().then(setSigner).catch(console.error);
    } else {
      setSigner(null);
    }
  }, [walletAddress]);

  const handleTokenCreated = (token: CreatedToken) => {
    // Trigger history refresh
    setRefreshHistory(prev => prev + 1);
    // Trigger minting component refresh (for role updates)
    setMintingRefreshTrigger(prev => prev + 1);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Tempo Token Launchpad</h1>
          <p className="text-gray-600">Create and deploy TIP-20 tokens on Tempo blockchain</p>
        </div>

        <div className="mb-6">
          <WalletConnect
            onConnect={(address) => setWalletAddress(address)}
            onDisconnect={() => {
              setWalletAddress('');
              setSigner(null);
            }}
          />
        </div>

        {walletAddress && signer ? (
          <>
            <TokenCreationForm 
              walletAddress={walletAddress} 
              signer={signer}
              onTokenCreated={handleTokenCreated}
            />
            <TransactionHistory 
              key={refreshHistory}
              walletAddress={walletAddress}
              signer={signer}
              refreshTrigger={mintingRefreshTrigger}
            />
          </>
        ) : (
          <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm text-center">
            <p className="text-gray-600">Please connect your wallet to create a token</p>
          </div>
        )}
      </div>
    </main>
  );
}
