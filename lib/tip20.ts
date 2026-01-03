import { provider } from './tempo';
import { TIP20_ABI } from './tip20-factory';
import { Contract } from 'ethers';

// Standard Tempo testnet tokens
export const STANDARD_TOKENS = {
  PATH_USD: '0x20C0000000000000000000000000000000000000',
  ALPHA_USD: '0x20C0000000000000000000000000000000000001',
  BETA_USD: '0x20C0000000000000000000000000000000000002',
  THETA_USD: '0x20C0000000000000000000000000000000000003'
};

export interface QuoteToken {
  address: string;
  name: string;
  symbol: string;
}

/**
 * Get list of available quote tokens
 */
export async function getAvailableQuoteTokens(): Promise<QuoteToken[]> {
  const tokens = [
    { address: STANDARD_TOKENS.ALPHA_USD, name: 'AlphaUSD', symbol: 'ALPHAUSD' },
    { address: STANDARD_TOKENS.BETA_USD, name: 'BetaUSD', symbol: 'BETAUSD' },
    { address: STANDARD_TOKENS.THETA_USD, name: 'ThetaUSD', symbol: 'THETAUSD' }
  ];

  // Fetch token names dynamically
  const tokenInfo = await Promise.all(
    tokens.map(async (token) => {
      try {
        const contract = new Contract(token.address, TIP20_ABI, provider);
        const name = await contract.name();
        const symbol = await contract.symbol();
        return {
          address: token.address,
          name,
          symbol
        };
      } catch {
        return token;
      }
    })
  );

  return tokenInfo;
}
