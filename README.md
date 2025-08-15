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

The app includes mock AI responses for transaction analysis. To integrate real AI,by:

1. **OpenAI Integration**:By adding our API key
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
