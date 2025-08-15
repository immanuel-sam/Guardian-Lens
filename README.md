<<<<<<< HEAD
# Web3 Security Analyzer

A decentralized application (dApp) for analyzing blockchain transaction security risks before signing. Built for Core Testnet with AI-powered transaction analysis and community-driven risk reporting.

## 🛡️ Core Idea

When a Web3 user is about to sign a blockchain transaction, our app will:
1. **Take the raw transaction data**
2. **Use AI to explain in plain English what the transaction will do**
3. **Give a "risk score" (low, medium, high, critical) based on predefined rules**
4. **Display this to the user before they approve the transaction**
5. **Allow community reporting of risky transactions on-chain**

## 🚀 Features

- **Transaction Analysis**: AI-powered explanation of transaction purpose and risks
- **Risk Assessment**: Automated risk scoring with visual indicators
- **Community Warnings**: Decentralized database of community-reported risky transactions
- **Core Testnet Integration**: Built specifically for Core Blockchain Testnet
- **Wallet Integration**: Seamless connection with RainbowKit and MetaMask
- **Real-time Analysis**: Instant transaction analysis with mock data
- **Risk Reporting**: Submit transaction risks to the blockchain for community awareness

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 with App Router
- **Web3**: RainbowKit + Wagmi for wallet integration
- **Blockchain**: Core Testnet (Chain ID: 1115)
- **Smart Contracts**: Solidity with Hardhat
- **Styling**: TailwindCSS
- **AI Integration**: OpenAI API (mock implementation ready)
- **Deployment**: Vercel/Netlify ready

## 📋 Prerequisites

- Node.js 16+ and npm/yarn
- MetaMask or other Web3 wallet
- Core Testnet test tokens (for transactions)
- WalletConnect Project ID (optional, for production)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd web3-security-analyzer
npm install
```

### 2. Environment Setup

Copy the example environment file and configure your settings:

```bash
cp env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Core Testnet Configuration
CORE_TESTNET_RPC_URL=https://rpc.test.btcs.network
CORE_SCAN_API_KEY=your_core_scan_api_key_here

# Wallet Configuration
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id_here

# Smart Contract Configuration (update after deployment)
NEXT_PUBLIC_CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890

# AI Service Configuration (optional)
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here

# Deployment Configuration
PRIVATE_KEY=your_private_key_for_deployment_here
```

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 4. Connect to Core Testnet

1. **Add Core Testnet to MetaMask**:
   - Network Name: Core Testnet
   - RPC URL: https://rpc.test.btcs.network
   - Chain ID: 1115
   - Currency Symbol: tCORE
   - Block Explorer: https://scan.test.btcs.network

2. **Get Test Tokens**: Visit the Core Testnet faucet to get test tokens

## 🔧 Smart Contract Deployment

### 1. Compile Contracts

```bash
npm run compile
```

### 2. Deploy to Core Testnet

```bash
npm run deploy
```

This will:
- Deploy the `RiskRegistry` contract to Core Testnet
- Verify the contract on Core Testnet Explorer
- Save deployment information to `deployment.json`

### 3. Update Environment Variables

After deployment, update your `.env.local` with the deployed contract address:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x... # Your deployed contract address
```

## 📱 Usage

### Transaction Analyzer

1. **Connect Wallet**: Click "Connect Wallet" in the header
2. **Input Transaction**: Paste a transaction hash or use "Simulate Analysis"
3. **Review Results**: 
   - AI explanation of what the transaction does
   - Risk score and level assessment
   - Transaction details and metadata
4. **Report Risk**: Submit risk level to the community database

### Risk Registry

1. **Search Transactions**: Check if a transaction has been reported as risky
2. **View Community Reports**: Browse recent community risk reports
3. **Statistics**: View registry statistics and risk distribution

## 🏗️ Project Structure

```
├── app/                    # Next.js App Router
│   ├── components/        # React components
│   │   ├── TransactionAnalyzer.js
│   │   ├── RiskRegistry.js
│   │   └── RiskBadge.js
│   ├── services/         # Business logic
│   │   └── transactionService.js
│   ├── globals.css       # Global styles
│   ├── layout.js         # Root layout
│   ├── page.js           # Main page
│   └── providers.js      # Web3 providers
├── contracts/            # Smart contracts
│   └── RiskRegistry.sol  # Main contract
├── scripts/              # Deployment scripts
│   └── deploy.js
├── hardhat.config.js     # Hardhat configuration
├── next.config.js        # Next.js configuration
├── tailwind.config.js    # TailwindCSS configuration
└── package.json
```

## 🔒 Smart Contract Details

### RiskRegistry Contract

**Functions**:
- `addRisk(bytes32 txHash, uint8 riskLevel)` - Report transaction risk
- `getRisk(bytes32 txHash)` - Get risk information for transaction
- `isRisky(bytes32 txHash)` - Check if transaction is reported as risky
- `getUserReports(address user)` - Get all reports by a user
- `getStats()` - Get contract statistics

**Risk Levels**:
- 0: Low Risk
- 1: Medium Risk  
- 2: High Risk
- 3: Critical Risk

**Events**:
- `RiskReported` - Emitted when a new risk is reported
- `RiskUpdated` - Emitted when a risk level is updated

## 🤖 AI Integration

The app includes mock AI responses for transaction analysis. To integrate real AI:

1. **OpenAI Integration**: Add your OpenAI API key to `.env.local`
2. **Update Service**: Modify `transactionService.js` to use real API calls
3. **Custom Prompts**: Adjust the AI prompts for better transaction analysis

### Example AI Integration

```javascript
// In transactionService.js
async generateExplanation(txData) {
  const prompt = `Analyze this transaction: ${JSON.stringify(txData)}`
  return await this.callOpenAI(prompt)
}
```

## 🚀 Deployment

### Vercel Deployment

1. **Push to GitHub**: Push your code to a GitHub repository
2. **Connect to Vercel**: Import the repository in Vercel
3. **Set Environment Variables**: Add all environment variables in Vercel dashboard
4. **Deploy**: Vercel will automatically deploy your app

### Netlify Deployment

1. **Push to GitHub**: Push your code to a GitHub repository
2. **Connect to Netlify**: Import the repository in Netlify
3. **Set Environment Variables**: Add all environment variables in Netlify dashboard
4. **Deploy**: Netlify will automatically deploy your app

### Build for Production

```bash
npm run build
npm start
```

## 🔒 Security Considerations

- **Private Keys**: Never commit private keys or sensitive data
- **Environment Variables**: Use environment variables for all sensitive configuration
- **Input Validation**: All user inputs are validated before processing
- **Error Handling**: Comprehensive error handling throughout the application
- **HTTPS**: Always use HTTPS in production

## 🧪 Testing

### Run Tests

```bash
npm test
```

### Test Smart Contract

```bash
npx hardhat test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
- Check the documentation
- Review existing issues
- Create a new issue with detailed information

## 🔮 Future Enhancements

- **Real Transaction Parsing**: Parse actual transaction data from blockchain
- **Advanced AI Models**: Integration with more sophisticated AI models
- **Multi-chain Support**: Support for other blockchain networks
- **Mobile App**: Native mobile application
- **Real-time Alerts**: Push notifications for high-risk transactions
- **Analytics Dashboard**: Advanced analytics and reporting
- **API Integration**: Public API for third-party integrations

## 📊 Demo Flow

1. **User connects wallet** to Core Testnet
2. **User pastes transaction hash** OR clicks "Simulate" for sample transaction
3. **App fetches mock transaction data** and generates analysis
4. **AI generates explanation** + mock risk score
5. **User can submit risk score** to blockchain smart contract
6. **Community can search** and view reported risks

---

**Note**: This is a demonstration app with mock implementations. For production use, replace mock services with real API integrations and deploy proper smart contracts.
=======
# Guardian-Lens
Guardian Lens is a real-time Web3 security platform that uses AI and on-chain monitoring to analyze transactions. It provides instant alerts on phishing and malicious contracts, empowering users to transact safely and with full control.
>>>>>>> 39d419b53891108d052e2aa9694abb5ed63a5e38
