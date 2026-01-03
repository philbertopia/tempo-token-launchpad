'use client';

import { useState, useEffect } from 'react';
import { createToken, getNextTokenId, calculateTokenAddress, type TokenCreationParams } from '@/lib/tip20-factory';
import { getAvailableQuoteTokens } from '@/lib/tip20';
import { saveTokenCreation } from '@/lib/storage';
import type { CreatedToken } from '@/types/token';
import TokenPreview from './TokenPreview';
import StatusMessage from './StatusMessage';
import TokenMinting from './TokenMinting';

interface TokenCreationFormProps {
  walletAddress: string;
  signer: any;
  onTokenCreated?: (token: CreatedToken) => void;
}

export default function TokenCreationForm({ walletAddress, signer, onTokenCreated }: TokenCreationFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    currency: 'USD',
    quoteToken: '0x0',
    admin: walletAddress
  });

  const [nextTokenId, setNextTokenId] = useState<number | null>(null);
  const [predictedAddress, setPredictedAddress] = useState<string>('');
  const [availableQuoteTokens, setAvailableQuoteTokens] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
  const [createdTokenAddress, setCreatedTokenAddress] = useState<string | null>(null);
  const [mintingRefreshTrigger, setMintingRefreshTrigger] = useState(0);

  useEffect(() => {
    // Update admin when wallet changes
    setFormData(prev => ({ ...prev, admin: walletAddress }));

    // Load next token ID and available quote tokens
    const loadData = async () => {
      try {
        const [tokenId, quoteTokens] = await Promise.all([
          getNextTokenId(),
          getAvailableQuoteTokens()
        ]);
        setNextTokenId(tokenId);
        setPredictedAddress(calculateTokenAddress(tokenId));
        setAvailableQuoteTokens(quoteTokens);
        
        // If not the first token (tokenId > 0), require a quote token
        if (tokenId > 0 && quoteTokens.length > 0) {
          // Auto-select first available quote token if currently set to "None"
          setFormData(prev => {
            if (prev.quoteToken === '0x0' || prev.quoteToken === '') {
              return { ...prev, quoteToken: quoteTokens[0].address };
            }
            return prev;
          });
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, [walletAddress]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setStatus({ type: null, message: '' });
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setStatus({ type: 'error', message: 'Token name is required' });
      return false;
    }
    if (!formData.symbol.trim()) {
      setStatus({ type: 'error', message: 'Token symbol is required' });
      return false;
    }
    if (formData.symbol.length > 10) {
      setStatus({ type: 'error', message: 'Symbol must be 10 characters or less' });
      return false;
    }
    if (!formData.currency.trim()) {
      setStatus({ type: 'error', message: 'Currency is required (e.g., USD)' });
      return false;
    }
    if (!formData.admin || !formData.admin.match(/^0x[a-fA-F0-9]{40}$/)) {
      setStatus({ type: 'error', message: 'Valid admin address is required' });
      return false;
    }
    // Validate quote token: if not first token, must select a quote token
    if (nextTokenId !== null && nextTokenId > 0) {
      if (formData.quoteToken === '0x0' || formData.quoteToken === '' || formData.quoteToken === '0x0000000000000000000000000000000000000000') {
        setStatus({ type: 'error', message: 'Quote token is required. You cannot use "None" for tokens after the first one.' });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsCreating(true);
    setStatus({ type: null, message: '' });

    try {
      const params: TokenCreationParams = {
        name: formData.name.trim(),
        symbol: formData.symbol.trim().toUpperCase(),
        currency: formData.currency.trim().toUpperCase(),
        quoteToken: formData.quoteToken,
        admin: formData.admin
      };

      const result = await createToken(signer, params);

      const createdToken: CreatedToken = {
        address: result.address,
        name: formData.name.trim(),
        symbol: formData.symbol.trim().toUpperCase(),
        currency: formData.currency.trim().toUpperCase(),
        txHash: result.txHash,
        timestamp: Date.now()
      };

      // Save to history
      saveTokenCreation(createdToken);

      // Automatically grant ISSUER_ROLE to the admin (token creator)
      try {
        const { grantTokenRole, getIssuerRoleHash } = await import('@/lib/tip20-factory');
        const issuerRole = getIssuerRoleHash();
        const grantResult = await grantTokenRole(signer, result.address, issuerRole, params.admin);
        
        // Wait a moment for the transaction to be processed
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Trigger refresh of minting component
        setMintingRefreshTrigger(prev => prev + 1);
        
        setStatus({
          type: 'success',
          message: `Token created successfully! Address: ${result.address}. ISSUER_ROLE has been automatically granted to you (tx: ${grantResult.txHash}). You can now mint tokens below.`
        });
      } catch (grantError: any) {
        // If granting role fails, still show success but warn user
        console.error('Error auto-granting ISSUER_ROLE:', grantError);
        setStatus({
          type: 'success',
          message: `Token created successfully! Address: ${result.address}. Note: Could not automatically grant ISSUER_ROLE. You may need to grant it manually below.`
        });
      }

      // Notify parent component
      if (onTokenCreated) {
        onTokenCreated(createdToken);
      }

      // Set created token address to show minting interface
      setCreatedTokenAddress(result.address);

      // Reset form
      setFormData({
        name: '',
        symbol: '',
        currency: 'USD',
        quoteToken: '0x0',
        admin: walletAddress
      });

      // Reload next token ID
      const newTokenId = await getNextTokenId();
      setNextTokenId(newTokenId);
      setPredictedAddress(calculateTokenAddress(newTokenId));
    } catch (error: any) {
      setStatus({
        type: 'error',
        message: error.message || 'Failed to create token'
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Create New TIP-20 Token</h2>
          <p className="text-gray-600">Deploy a new token on Tempo using the TIP-20 Factory</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Token Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="My Awesome Token"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Token Symbol *
          </label>
          <input
            type="text"
            value={formData.symbol}
            onChange={(e) => handleInputChange('symbol', e.target.value.toUpperCase())}
            placeholder="MAT"
            maxLength={10}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
          <p className="mt-1 text-sm text-gray-500">Max 10 characters, will be converted to uppercase</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Currency *
          </label>
          <input
            type="text"
            value={formData.currency}
            onChange={(e) => handleInputChange('currency', e.target.value.toUpperCase())}
            placeholder="USD"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
          <p className="mt-1 text-sm text-gray-500">Currency identifier (e.g., USD, EUR)</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Quote Token {nextTokenId !== null && nextTokenId > 0 && <span className="text-red-500">*</span>}
          </label>
          <select
            value={formData.quoteToken}
            onChange={(e) => handleInputChange('quoteToken', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required={nextTokenId !== null && nextTokenId > 0}
          >
            {nextTokenId === 0 ? (
              <option value="0x0">None (First Token)</option>
            ) : (
              <option value="" disabled>Select a quote token</option>
            )}
            {availableQuoteTokens.map((token) => (
              <option key={token.address} value={token.address}>
                {token.name} ({token.symbol})
              </option>
            ))}
          </select>
          <p className="mt-1 text-sm text-gray-500">
            {nextTokenId === 0 
              ? 'Token used for pricing. Use "None" for the first token, or select an existing TIP-20 token.'
              : 'Token used for pricing. You must select an existing TIP-20 token (cannot use "None" for tokens after the first one).'
            }
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Admin Address *
          </label>
          <input
            type="text"
            value={formData.admin}
            onChange={(e) => handleInputChange('admin', e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm"
            required
          />
          <p className="mt-1 text-sm text-gray-500">Address that will receive admin role on the token</p>
        </div>

        {nextTokenId !== null && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Next Token ID:</strong> {nextTokenId}
            </p>
            <p className="text-sm text-blue-800 mt-1">
              <strong>Predicted Address:</strong> <span className="font-mono">{predictedAddress}</span>
            </p>
          </div>
        )}

        <TokenPreview formData={formData} predictedAddress={predictedAddress} />

        <StatusMessage type={status.type} message={status.message} />

        <button
          type="submit"
          disabled={isCreating}
          className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isCreating ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating Token...
            </span>
          ) : (
            'Create Token'
          )}
        </button>
      </form>

      {/* Show minting interface after token creation */}
      {createdTokenAddress && (
        <div className="mt-6">
          <TokenMinting
            tokenAddress={createdTokenAddress}
            walletAddress={walletAddress}
            signer={signer}
            tokenSymbol={formData.symbol || undefined}
            refreshTrigger={mintingRefreshTrigger}
          />
        </div>
      )}
    </div>
  );
}
