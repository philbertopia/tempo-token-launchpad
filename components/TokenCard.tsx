'use client';

import { useState } from 'react';
import type { CreatedToken } from '@/types/token';
import TokenMinting from './TokenMinting';

interface TokenCardProps {
  token: CreatedToken;
  walletAddress?: string;
  signer?: any;
  refreshTrigger?: number;
}

export default function TokenCard({ token, walletAddress, signer, refreshTrigger }: TokenCardProps) {
  const [showMinting, setShowMinting] = useState(false);
  const [showAddToWallet, setShowAddToWallet] = useState(false);
  const [copied, setCopied] = useState(false);
  const blockExplorer = process.env.NEXT_PUBLIC_BLOCK_EXPLORER || 'https://explore.tempo.xyz';
  const contractVerification = process.env.NEXT_PUBLIC_CONTRACT_VERIFICATION || 'https://contracts.tempo.xyz';
  const tokenlistRegistry = process.env.NEXT_PUBLIC_TOKENLIST_REGISTRY || 'https://tokenlist.tempo.xyz';

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{token.name}</h3>
          <p className="text-sm text-gray-600 mt-1">{token.symbol} ({token.currency})</p>
        </div>
        <span className="text-xs text-gray-500">{formatDate(token.timestamp)}</span>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm text-gray-600">Token Address</p>
          <button
            onClick={() => copyToClipboard(token.address)}
            className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
          >
            {copied ? (
              <>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </>
            )}
          </button>
        </div>
        <p className="font-mono text-sm break-all text-gray-900 bg-gray-50 p-2 rounded border">{token.address}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href={`${blockExplorer}/address/${token.address}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium"
        >
          View on Explorer
        </a>
        <a
          href={`${blockExplorer}/tx/${token.txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
        >
          View Transaction
        </a>
        <a
          href={`${contractVerification}?address=${token.address}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
        >
          Verify Contract
        </a>
        <a
          href={tokenlistRegistry}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm font-medium"
        >
          Submit to Tokenlist
        </a>
      </div>

      {/* Mint Tokens Section */}
      {walletAddress && signer && (
        <div className="mt-4">
          <button
            onClick={() => setShowMinting(!showMinting)}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium flex items-center justify-center"
          >
            {showMinting ? (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
                Hide Minting
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Mint Tokens
              </>
            )}
          </button>
          
          {showMinting && (
            <TokenMinting
              tokenAddress={token.address}
              walletAddress={walletAddress}
              signer={signer}
              tokenSymbol={token.symbol}
              refreshTrigger={refreshTrigger}
            />
          )}
        </div>
      )}

      <div className="mt-4 space-y-3">
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <button
            onClick={() => setShowAddToWallet(!showAddToWallet)}
            className="w-full text-left flex items-center justify-between"
          >
            <p className="text-sm text-green-800 font-semibold">📱 How to Add This Token to MetaMask</p>
            <svg 
              className={`w-4 h-4 text-green-800 transition-transform ${showAddToWallet ? 'transform rotate-180' : ''}`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {showAddToWallet && (
            <div className="mt-3 space-y-2 text-xs text-green-700">
              <p className="font-semibold mb-2">Step-by-Step Instructions:</p>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>Open your MetaMask extension or mobile app</li>
                <li>Make sure you're connected to the <strong>Tempo Testnet</strong> network</li>
                <li>In MetaMask, look at the bottom of your asset list and click <strong>"Import tokens"</strong> (or "Add token" on mobile)</li>
                <li>Click the <strong>"Custom Token"</strong> tab at the top</li>
                <li>In the <strong>"Token Contract Address"</strong> field, paste this address:</li>
              </ol>
              <div className="bg-white p-2 rounded border border-green-300 mt-2 mb-2">
                <p className="font-mono text-xs break-all">{token.address}</p>
              </div>
              <ol className="list-decimal list-inside space-y-2 ml-2" start={6}>
                <li>MetaMask should automatically fill in the <strong>Token Symbol</strong> ({token.symbol})</li>
                <li>Make sure <strong>Token Decimals</strong> is set to <strong>6</strong> (TIP-20 tokens use 6 decimals)</li>
                <li>Click <strong>"Add Custom Token"</strong></li>
                <li>Click <strong>"Import Tokens"</strong> to confirm</li>
                <li>Your token should now appear in your MetaMask wallet! 🎉</li>
              </ol>
              <div className="mt-3 p-2 bg-green-100 rounded border border-green-300">
                <p className="text-xs font-semibold text-green-800 mb-1">💡 Quick Tip:</p>
                <p className="text-xs text-green-700">Click the "Copy" button above the token address to quickly copy it to your clipboard!</p>
              </div>
            </div>
          )}
        </div>
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-800">
            <strong>Tokenlist Submission:</strong> To add this token to the Tempo tokenlist, submit a PR to{' '}
            <a
              href="https://github.com/tempoxyz/tempo-apps"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-blue-900"
            >
              tempoxyz/tempo-apps
            </a>
            {' '}with the token details in the required format.
          </p>
        </div>
      </div>
    </div>
  );
}
