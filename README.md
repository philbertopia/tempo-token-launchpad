# Tempo Token Launchpad

A Next.js-based web application for creating and deploying TIP-20 tokens on the Tempo testnet. Users can connect their MetaMask wallet to create new tokens using the TIP-20 Factory precompile.

## Features

- 🔗 **MetaMask Integration** - Connect wallet and automatically switch to Tempo testnet
- 🪙 **Token Creation** - Create new TIP-20 tokens with custom name, symbol, currency, and quote token
- 📊 **Token Preview** - Preview token details before creation
- 📜 **Transaction History** - View all created tokens with links to block explorer
- ✅ **Contract Verification** - Quick links to verify contracts
- 📋 **Tokenlist Integration** - Instructions for submitting tokens to Tempo tokenlist

## Prerequisites

- Node.js 18+ and npm
- MetaMask browser extension (for wallet connection)
- Access to Tempo testnet

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd tempo-launchpad
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_TEMPO_RPC_URL=https://rpc.testnet.tempo.xyz
   NEXT_PUBLIC_BLOCK_EXPLORER=https://explore.tempo.xyz
   NEXT_PUBLIC_CONTRACT_VERIFICATION=https://contracts.tempo.xyz
   NEXT_PUBLIC_TOKENLIST_REGISTRY=https://tokenlist.tempo.xyz
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Creating a Token

1. **Connect MetaMask:**
   - Click "Connect MetaMask" button
   - Approve the connection request
   - The app will automatically add Tempo testnet if not already added

2. **Fill in Token Details:**
   - **Token Name**: The full name of your token (e.g., "My Awesome Token")
   - **Token Symbol**: Short symbol (max 10 characters, e.g., "MAT")
   - **Currency**: Currency identifier (e.g., "USD", "EUR")
   - **Quote Token**: Select a quote token for pricing (use "None" for the first token)
   - **Admin Address**: Address that will receive admin role (defaults to your wallet)

3. **Review Preview:**
   - Check the token preview to verify details
   - Note the predicted token address

4. **Create Token:**
   - Click "Create Token" button
   - Approve the transaction in MetaMask
   - Wait for confirmation
   - Your token will be created and saved to transaction history

### Transaction History

- View all tokens you've created
- Each token card shows:
  - Token name, symbol, and address
  - Creation timestamp
  - Links to block explorer (transaction and token address)
  - Link to contract verification
  - Link to tokenlist registry
- Clear history option available

## Project Structure

```
tempo-launchpad/
├── app/
│   ├── page.tsx                 # Main launchpad page
│   ├── layout.tsx               # Root layout with metadata
│   └── globals.css              # Global styles
├── components/
│   ├── WalletConnect.tsx        # MetaMask connection component
│   ├── TokenCreationForm.tsx    # Main token creation form
│   ├── TokenPreview.tsx         # Preview token details
│   ├── TransactionHistory.tsx   # Display created tokens history
│   ├── TokenCard.tsx            # Card component for tokens
│   └── StatusMessage.tsx        # Success/error messages
├── lib/
│   ├── tempo.ts                  # Tempo network configuration
│   ├── tip20-factory.ts          # TIP-20 Factory interactions
│   ├── tip20.ts                  # TIP-20 token utilities
│   └── storage.ts                # LocalStorage utilities
├── types/
│   └── token.ts                  # TypeScript types
└── package.json
```

## TIP-20 Factory

The launchpad uses the TIP-20 Factory precompile at `0x20Fc000000000000000000000000000000000000` to create tokens. Token addresses are deterministic and calculated as:

```
0x20C0000000000000000000000000000000000000 | tokenId
```

## Tempo Testnet Details

- **Network Name:** Tempo Testnet (Andantino)
- **Chain ID:** 42429 (0xa5bd)
- **RPC URL:** https://rpc.testnet.tempo.xyz
- **Block Explorer:** https://explore.tempo.xyz
- **Currency Symbol:** USD

## Development

### Build for Production

```bash
npm run build
npm start
```

### Run Linter

```bash
npm run lint
```

## Troubleshooting

### MetaMask Not Connecting

- Ensure MetaMask is installed and unlocked
- Check that you're allowing the site to connect
- Try refreshing the page

### Network Not Switching

- The app will automatically add Tempo testnet if it's not in your MetaMask
- If it fails, manually add the network using the details above

### Transaction Fails

- Make sure you have enough native tokens (USD) for gas
- Check that you're on Tempo testnet
- Verify the quote token is valid (or use "None" for first token)

### Token Creation Errors

- **Invalid Quote Token**: Ensure the quote token is a valid TIP-20 address or use "None" for the first token
- **Currency Mismatch**: USD tokens must use USD quote tokens
- **Invalid Address**: Admin address must be a valid Ethereum address

## License

MIT

## Links

- [Tempo Documentation](https://docs.tempo.xyz)
- [Tempo Block Explorer](https://explore.tempo.xyz)
- [Tempo Website](https://tempo.xyz)
- [Tempo Tokenlist](https://tokenlist.tempo.xyz)
