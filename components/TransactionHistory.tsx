'use client';

import { useState, useEffect } from 'react';
import { getTokenHistory, clearTokenHistory } from '@/lib/storage';
import type { CreatedToken } from '@/types/token';
import TokenCard from './TokenCard';

interface TransactionHistoryProps {
  walletAddress?: string;
  signer?: any;
  refreshTrigger?: number;
}

export default function TransactionHistory({ walletAddress, signer, refreshTrigger }: TransactionHistoryProps) {
  const [tokens, setTokens] = useState<CreatedToken[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const history = getTokenHistory();
    setTokens(history);
  };

  const handleClearHistory = () => {
    if (showClearConfirm) {
      clearTokenHistory();
      setTokens([]);
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
    }
  };

  if (tokens.length === 0) {
    return (
      <div className="mt-8 bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Transaction History</h2>
        <p className="text-gray-600">No tokens created yet. Create your first token above!</p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Transaction History</h2>
        <button
          onClick={handleClearHistory}
          className="px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
        >
          {showClearConfirm ? 'Confirm Clear' : 'Clear History'}
        </button>
      </div>
      {showClearConfirm && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">Are you sure you want to clear all history? This action cannot be undone.</p>
        </div>
      )}
      <div className="space-y-4">
        {tokens.map((token, index) => (
          <TokenCard 
            key={`${token.address}-${index}`} 
            token={token}
            walletAddress={walletAddress}
            signer={signer}
            refreshTrigger={refreshTrigger}
          />
        ))}
      </div>
    </div>
  );
}
