'use client';

import { useState, useEffect } from 'react';
import { getTokenRoleInfo, grantTokenRole, mintTokens, getTokenBalance, getIssuerRoleHash } from '@/lib/tip20-factory';
import StatusMessage from './StatusMessage';

interface TokenMintingProps {
  tokenAddress: string;
  walletAddress: string;
  signer: any;
  tokenSymbol?: string;
  refreshTrigger?: number; // Trigger refresh when this changes
}

export default function TokenMinting({ tokenAddress, walletAddress, signer, tokenSymbol, refreshTrigger }: TokenMintingProps) {
  const [hasIssuerRole, setHasIssuerRole] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isCheckingRole, setIsCheckingRole] = useState(true);
  const [isGrantingRole, setIsGrantingRole] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [balance, setBalance] = useState<string>('0');
  const [isLoadingBalance, setIsLoadingBalance] = useState(true);
  const [mintForm, setMintForm] = useState({
    recipient: walletAddress,
    amount: '1000'
  });
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });

  useEffect(() => {
    if (tokenAddress && walletAddress) {
      checkRoleAndBalance();
      // Update recipient to current wallet address
      setMintForm(prev => ({ ...prev, recipient: walletAddress }));
    }
  }, [tokenAddress, walletAddress, refreshTrigger]);

  const checkRoleAndBalance = async () => {
    setIsCheckingRole(true);
    setIsLoadingBalance(true);
    try {
      const [roleInfo, tokenBalance] = await Promise.all([
        getTokenRoleInfo(tokenAddress, walletAddress),
        getTokenBalance(tokenAddress, walletAddress)
      ]);
      
      setHasIssuerRole(roleInfo.hasIssuerRole);
      setIsAdmin(roleInfo.isAdmin);
      setBalance(tokenBalance);
    } catch (error) {
      console.error('Error checking role and balance:', error);
      // Set both to false on error to show the error message
      setHasIssuerRole(false);
      setIsAdmin(false);
    } finally {
      setIsCheckingRole(false);
      setIsLoadingBalance(false);
    }
  };

  const handleGrantRole = async () => {
    setIsGrantingRole(true);
    setStatus({ type: null, message: '' });

    try {
      const issuerRole = getIssuerRoleHash();
      const result = await grantTokenRole(signer, tokenAddress, issuerRole, walletAddress);
      
      setStatus({
        type: 'success',
        message: `ISSUER_ROLE granted successfully! Transaction: ${result.txHash}. You can now mint tokens.`
      });

      // Wait a bit for the transaction to be fully processed
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Refresh role status
      await checkRoleAndBalance();
    } catch (error: any) {
      let errorMessage = error.message || 'Failed to grant ISSUER_ROLE';
      
      // Provide more helpful error messages
      if (errorMessage.includes('Unauthorized') || errorMessage.includes('not authorized')) {
        errorMessage = 'You are not authorized to grant this role. Only the token admin (the address that created the token) can grant ISSUER_ROLE. Make sure you created this token with your current wallet address.';
      }
      
      setStatus({
        type: 'error',
        message: errorMessage
      });
    } finally {
      setIsGrantingRole(false);
    }
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!mintForm.recipient || !mintForm.recipient.match(/^0x[a-fA-F0-9]{40}$/)) {
      setStatus({ type: 'error', message: 'Invalid recipient address' });
      return;
    }

    if (!mintForm.amount || parseFloat(mintForm.amount) <= 0) {
      setStatus({ type: 'error', message: 'Amount must be greater than 0' });
      return;
    }

    setIsMinting(true);
    setStatus({ type: null, message: '' });

    try {
      const result = await mintTokens(signer, tokenAddress, mintForm.recipient, mintForm.amount);
      
      const recipientShort = mintForm.recipient.slice(0, 10) + '...';
      setStatus({
        type: 'success',
        message: `Successfully minted ${mintForm.amount} ${tokenSymbol || 'tokens'} to ${recipientShort}\nTransaction: ${result.txHash}`
      });

      // Refresh balance
      await checkRoleAndBalance();
      
      // Reset form if minting to own wallet
      if (mintForm.recipient.toLowerCase() === walletAddress.toLowerCase()) {
        setMintForm(prev => ({ ...prev, amount: '1000' }));
      }
    } catch (error: any) {
      setStatus({
        type: 'error',
        message: error.message || 'Failed to mint tokens'
      });
    } finally {
      setIsMinting(false);
    }
  };

  const handleQuickMint = async (amount: string) => {
    if (!walletAddress || !walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      setStatus({ type: 'error', message: 'Invalid wallet address' });
      return;
    }

    setIsMinting(true);
    setStatus({ type: null, message: '' });

    try {
      const result = await mintTokens(signer, tokenAddress, walletAddress, amount);
      
      setStatus({
        type: 'success',
        message: `Successfully minted ${amount} ${tokenSymbol || 'tokens'} to your wallet!\nTransaction: ${result.txHash}`
      });

      // Refresh balance
      await checkRoleAndBalance();
    } catch (error: any) {
      setStatus({
        type: 'error',
        message: error.message || 'Failed to mint tokens'
      });
    } finally {
      setIsMinting(false);
    }
  };

  if (isCheckingRole) {
    return (
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <p className="text-sm text-gray-600">Checking role status...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm mt-4 w-full max-w-full overflow-hidden">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Mint Tokens</h3>

      {/* Balance Display */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Your Balance:</span>
          <span className="text-lg font-semibold text-gray-900">
            {isLoadingBalance ? 'Loading...' : `${balance} ${tokenSymbol || ''}`}
          </span>
        </div>
      </div>

      {/* Role Status */}
      {!hasIssuerRole && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800 mb-3">
            <strong>Action Required:</strong> You need the ISSUER_ROLE to mint tokens. 
            {isAdmin 
              ? ' As the token admin, you can grant yourself this role below.'
              : ' If you created this token, you should be the admin and can grant yourself this role. If you did not create this token, contact the token admin.'
            }
          </p>
          <button
            onClick={handleGrantRole}
            disabled={isGrantingRole}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            {isGrantingRole ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Granting Role...
              </span>
            ) : (
              'Grant ISSUER_ROLE to Myself'
            )}
          </button>
          {!isAdmin && (
            <p className="text-xs text-yellow-700 mt-2">
              Note: If you created this token with your current wallet, you should be the admin. The role check may be failing - try clicking the button anyway.
            </p>
          )}
        </div>
      )}

      {/* Minting Form - Always show, but disable if no role */}
      <div className={`${hasIssuerRole ? '' : 'opacity-50 pointer-events-none'} min-w-0`}>
        {/* Quick Mint Buttons */}
        <div className="mb-4 flex gap-2 flex-wrap">
          <button
            onClick={() => handleQuickMint('1000')}
            disabled={!hasIssuerRole}
            className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Quick Mint: 1,000
          </button>
          <button
            onClick={() => handleQuickMint('10000')}
            disabled={!hasIssuerRole}
            className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Quick Mint: 10,000
          </button>
          <button
            onClick={() => handleQuickMint('100000')}
            disabled={!hasIssuerRole}
            className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Quick Mint: 100,000
          </button>
        </div>

        <form onSubmit={handleMint} className="space-y-4 min-w-0">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recipient Address *
            </label>
            <input
              type="text"
              value={mintForm.recipient}
              onChange={(e) => setMintForm(prev => ({ ...prev, recipient: e.target.value }))}
              placeholder="0x..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm disabled:bg-gray-100"
              required
              disabled={!hasIssuerRole}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <input
              type="text"
              value={mintForm.amount}
              onChange={(e) => setMintForm(prev => ({ ...prev, amount: e.target.value }))}
              placeholder="1000"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
              required
              disabled={!hasIssuerRole}
            />
            <p className="mt-1 text-sm text-gray-500">TIP-20 tokens use 6 decimals</p>
          </div>

          <StatusMessage type={status.type} message={status.message} />

          <button
            type="submit"
            disabled={isMinting || !hasIssuerRole}
            className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isMinting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Minting Tokens...
              </span>
            ) : (
              'Mint Tokens'
            )}
          </button>
        </form>
      </div>
      
      {!hasIssuerRole && (
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Note:</strong> The minting form is shown above but disabled until you have ISSUER_ROLE. Grant the role using the button above to enable minting.
          </p>
        </div>
      )}
    </div>
  );
}
