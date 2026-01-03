import { Contract, JsonRpcProvider, keccak256, toUtf8Bytes, formatUnits, parseUnits } from 'ethers';
import { provider } from './tempo';
import type { TokenCreationParams } from '@/types/token';

// TIP-20 Factory precompile address
export const TIP20_FACTORY_ADDRESS = '0x20Fc000000000000000000000000000000000000';

// TIP-20 Factory ABI
export const TIP20_FACTORY_ABI = [
  'function createToken(string memory name, string memory symbol, string memory currency, address quoteToken, address admin) external returns (address)',
  'function isTIP20(address token) external view returns (bool)',
  'function tokenIdCounter() external view returns (uint256)',
  'event TokenCreated(address indexed token, uint256 indexed tokenId, string name, string symbol, string currency, address quoteToken, address admin)',
] as const;

// TIP-20 Token ABI (for verification and operations)
export const TIP20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function currency() view returns (string)',
  'function decimals() pure returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function quoteToken() view returns (address)',
  'function paused() view returns (bool)',
  'function supplyCap() view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
  'function mint(address to, uint256 amount)',
  'function ISSUER_ROLE() view returns (bytes32)',
  'function hasRole(address account, bytes32 role) view returns (bool)',
  'function grantRole(bytes32 role, address account)',
] as const;

/**
 * Get TIP-20 Factory contract instance
 */
export function getTIP20Factory(signer?: any) {
  return new Contract(TIP20_FACTORY_ADDRESS, TIP20_FACTORY_ABI, signer || provider);
}

/**
 * Get next token ID that will be assigned
 */
export async function getNextTokenId(): Promise<number> {
  try {
    const factory = getTIP20Factory();
    const counter = await factory.tokenIdCounter();
    return Number(counter);
  } catch (error: any) {
    console.error('Error getting token ID counter:', error);
    throw new Error('Failed to get token ID counter');
  }
}

/**
 * Calculate the deterministic address for a token ID
 */
export function calculateTokenAddress(tokenId: number): string {
  // TIP-20 addresses are: 0x20C0000000000000000000000000000000000000 | tokenId
  const prefix = BigInt('0x20C0000000000000000000000000000000000000');
  const id = BigInt(tokenId);
  const address = prefix | id;
  return '0x' + address.toString(16).padStart(40, '0');
}

/**
 * Create a new TIP-20 token
 */
export async function createToken(
  signer: any,
  params: TokenCreationParams
): Promise<{ address: string; txHash: string }> {
  try {
    const factory = getTIP20Factory(signer);
    
    // Validate quote token (must be address(0) for first token, or valid TIP-20)
    let quoteTokenAddress = params.quoteToken;
    if (quoteTokenAddress === '0x0' || quoteTokenAddress === '') {
      quoteTokenAddress = '0x0000000000000000000000000000000000000000';
    }

    // Call createToken
    const tx = await factory.createToken(
      params.name,
      params.symbol,
      params.currency,
      quoteTokenAddress,
      params.admin
    );

    // Wait for transaction
    const receipt = await tx.wait();
    
    // Find TokenCreated event
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = factory.interface.parseLog(log);
        return parsed?.name === 'TokenCreated';
      } catch {
        return false;
      }
    });

    if (!event) {
      throw new Error('TokenCreated event not found');
    }

    const parsedEvent = factory.interface.parseLog(event);
    const tokenAddress = parsedEvent?.args.token;

    return {
      address: tokenAddress,
      txHash: receipt.hash
    };
  } catch (error: any) {
    console.error('Error creating token:', error);
    
    // Parse common errors
    if (error.message?.includes('InvalidQuoteToken') || error.data === '0xd15b4fe2') {
      throw new Error('Invalid quote token. For tokens after the first one, you must select a valid TIP-20 token as the quote token. "None" can only be used for the very first token (tokenId 0).');
    }
    
    // Check for revert reason
    if (error.reason) {
      throw new Error(error.reason);
    }
    
    // Check for data field that might contain error info
    if (error.data && typeof error.data === 'string' && error.data.startsWith('0x')) {
      // Try to decode common errors
      if (error.data === '0xd15b4fe2') {
        throw new Error('Invalid quote token. You must select a valid TIP-20 token as the quote token.');
      }
    }
    
    // Generic error message
    const errorMessage = error.message || 'Failed to create token';
    if (errorMessage.includes('execution reverted')) {
      throw new Error('Transaction failed. This usually means the quote token is invalid. For tokens after the first one, you must select an existing TIP-20 token.');
    }
    
    throw new Error(errorMessage);
  }
}

/**
 * Verify if an address is a valid TIP-20 token
 */
export async function isTIP20Token(address: string): Promise<boolean> {
  try {
    const factory = getTIP20Factory();
    return await factory.isTIP20(address);
  } catch (error) {
    return false;
  }
}

/**
 * Get token info after creation
 */
export async function getTokenInfo(tokenAddress: string) {
  try {
    const token = new Contract(tokenAddress, TIP20_ABI, provider);
    const [name, symbol, currency, decimals, totalSupply, quoteToken, paused, supplyCap] = await Promise.all([
      token.name(),
      token.symbol(),
      token.currency(),
      token.decimals(),
      token.totalSupply(),
      token.quoteToken(),
      token.paused(),
      token.supplyCap()
    ]);

    return {
      name,
      symbol,
      currency,
      decimals: Number(decimals),
      totalSupply: totalSupply.toString(),
      quoteToken,
      paused,
      supplyCap: supplyCap.toString(),
      address: tokenAddress
    };
  } catch (error: any) {
    throw new Error(`Failed to get token info: ${error.message}`);
  }
}

/**
 * Get ISSUER_ROLE hash (keccak256("ISSUER_ROLE"))
 */
export function getIssuerRoleHash(): string {
  // #region agent log
  const roleHash = keccak256(toUtf8Bytes('ISSUER_ROLE'));
  fetch('http://127.0.0.1:7242/ingest/656b5df5-2ca8-4c78-bd36-17d8c414636c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/tip20-factory.ts:getIssuerRoleHash',message:'Calculated ISSUER_ROLE hash',data:{roleHash,roleString:'ISSUER_ROLE'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  return roleHash;
}

/**
 * Get DEFAULT_ADMIN_ROLE hash (0x0)
 */
export function getDefaultAdminRoleHash(): string {
  return '0x0000000000000000000000000000000000000000000000000000000000000000';
}

/**
 * Check if an account has a specific role on a token
 */
export async function getTokenRole(
  tokenAddress: string,
  role: string,
  account: string
): Promise<boolean> {
  try {
    const token = new Contract(tokenAddress, TIP20_ABI, provider);
    // Pass address as-is - contracts handle address comparison correctly
    const result = await token.hasRole(account, role);
    return result;
  } catch (error: any) {
    console.error('Error checking token role:', error);
    // Don't silently fail - check error type
    if (error.message?.includes('revert') || error.message?.includes('execution reverted')) {
      // Contract call reverted - likely means role doesn't exist or account doesn't have it
      return false;
    }
    // For other errors, log and return false
    console.error('Unexpected error checking role:', error);
    return false;
  }
}

/**
 * Get token role information for an account
 */
export async function getTokenRoleInfo(
  tokenAddress: string,
  account: string
): Promise<{ hasIssuerRole: boolean; isAdmin: boolean }> {
  try {
    const issuerRole = getIssuerRoleHash();
    const adminRole = getDefaultAdminRoleHash();
    
    // Pass address as-is to contract calls
    const [hasIssuerRole, isAdmin] = await Promise.all([
      getTokenRole(tokenAddress, issuerRole, account),
      getTokenRole(tokenAddress, adminRole, account)
    ]);

    return { hasIssuerRole, isAdmin };
  } catch (error: any) {
    console.error('Error getting token role info:', error);
    // Return false for both to be safe, but log the error
    return { hasIssuerRole: false, isAdmin: false };
  }
}

/**
 * Grant a role to an account on a token
 */
export async function grantTokenRole(
  signer: any,
  tokenAddress: string,
  role: string,
  account: string
): Promise<{ txHash: string }> {
  try {
    const token = new Contract(tokenAddress, TIP20_ABI, signer);
    // Pass address as-is - contracts handle address comparison correctly
    const tx = await token.grantRole(role, account);
    const receipt = await tx.wait();
    
    return { txHash: receipt.hash };
  } catch (error: any) {
    console.error('Error granting token role:', error);
    throw new Error(error.message || 'Failed to grant role');
  }
}

/**
 * Get token balance for an account
 */
export async function getTokenBalance(
  tokenAddress: string,
  account: string
): Promise<string> {
  try {
    const token = new Contract(tokenAddress, TIP20_ABI, provider);
    // Pass address as-is - contracts handle address comparison correctly
    const balance = await token.balanceOf(account);
    const decimals = await token.decimals();
    const formattedBalance = formatUnits(balance, Number(decimals));
    return formattedBalance;
  } catch (error: any) {
    console.error('Error getting token balance:', error);
    return '0';
  }
}

/**
 * Mint tokens to an address
 */
export async function mintTokens(
  signer: any,
  tokenAddress: string,
  to: string,
  amount: string // Human-readable amount
): Promise<{ txHash: string }> {
  try {
    const token = new Contract(tokenAddress, TIP20_ABI, signer);
    
    // TIP-20 tokens use 6 decimals
    const decimals = await token.decimals();
    const amountWei = parseUnits(amount, Number(decimals));
    
    // Pass address as-is - contracts handle address comparison correctly
    const tx = await token.mint(to, amountWei);
    const receipt = await tx.wait();
    
    return { txHash: receipt.hash };
  } catch (error: any) {
    console.error('Error minting tokens:', error);
    
    if (error.message?.includes('Unauthorized')) {
      throw new Error('You do not have the ISSUER_ROLE. Please grant yourself the ISSUER_ROLE first.');
    }
    
    throw new Error(error.message || 'Failed to mint tokens');
  }
}
