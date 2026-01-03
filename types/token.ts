export interface TokenCreationParams {
  name: string;
  symbol: string;
  currency: string;
  quoteToken: string;
  admin: string;
}

export interface CreatedToken {
  address: string;
  name: string;
  symbol: string;
  currency: string;
  txHash: string;
  timestamp: number;
  blockNumber?: number;
}

export interface TokenMintingParams {
  tokenAddress: string;
  recipient: string;
  amount: string; // Human-readable amount
}

export interface TokenRoleInfo {
  hasIssuerRole: boolean;
  isAdmin: boolean;
}
