// Transaction Service for analyzing blockchain transactions
// This service provides mock transaction analysis and LLM integration

import { computeRiskScore } from '../lib/riskAlgorithm';
import { explainTxPlainEnglish } from '../lib/explain';

class TransactionService {
  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || null;
    this.baseUrl = 'https://api.openai.com/v1/chat/completions';
  }

  /**
   * Analyze a transaction hash for security risks
   * @param {string} txHash - Transaction hash to analyze
   * @returns {Promise<Object>} Analysis result
   */
  async analyzeTransaction(txHash) {
    try {
      if (!this.isValidTxHash(txHash)) {
        throw new Error('Invalid transaction hash format');
      }
      await new Promise(resolve => setTimeout(resolve, 1500));
      const txData = this.getMockTransactionData(txHash);
      const riskAnalysis = computeRiskScore(txData);
      const explanation = await this.generateExplanation(txData, riskAnalysis);
      return {
        txHash,
        txData,
        explanation,
        ...riskAnalysis,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Transaction analysis failed:', error);
      throw error;
    }
  }

  /**
   * Simulate transaction analysis with sample data
   * @param {string} scenario - Scenario to simulate (safe, swap, approval, suspicious)
   * @returns {Promise<Object>} Simulated analysis result
   */
  async simulateAnalysis(scenario = 'safe') {
    const scenarioHashes = {
      safe: '0x0000000000000000000000000000000000000000000000000000000000000000',
      swap: '0x0000000000000000000000000000000000000000000000000000000000000003',
      approval: '0x0000000000000000000000000000000000000000000000000000000000000002',
      suspicious: '0x0000000000000000000000000000000000000000000000000000000000000004',
    };
    return this.analyzeTransaction(scenarioHashes[scenario] || scenarioHashes.safe);
  }

  /**
   * Generate AI explanation for transaction
   * @param {Object} txData - Transaction data
   * @param {Object} riskAnalysis - Risk analysis result
   * @returns {Promise<string>} AI-generated explanation
   */
  async generateExplanation(txData, riskAnalysis) {
    try {
      if (this.apiKey) {
        try {
          const aiExplanation = await this.callOpenAI(this.buildAnalysisPrompt(txData, riskAnalysis));
          if (aiExplanation && aiExplanation.length > 20) return aiExplanation;
        } catch (error) {
          console.warn('OpenAI API failed, falling back to mock:', error);
        }
      }
      return explainTxPlainEnglish(txData, riskAnalysis);
    } catch (error) {
      console.error('Failed to generate explanation:', error);
      return 'Unable to generate explanation. Please verify transaction details manually.';
    }
  }

  /**
   * Get mock transaction data based on hash
   * @param {string} txHash - Transaction hash
   * @returns {Object} Mock transaction data
   */
  getMockTransactionData(txHash) {
    const hashNum = parseInt(txHash.slice(2, 10), 16);
    const types = ['token_transfer', 'contract_interaction', 'approval', 'swap', 'suspicious'];
    const type = types[hashNum % types.length];

    const baseData = {
      hash: txHash,
      from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
      to: '0x1234567890123456789012345678901234567890',
      value: '0.1',
      gasPrice: 20,
      type,
      verified: true,
      honeypot: false,
      contractAge: 365,
    };

    switch (type) {
      case 'token_transfer':
        return { ...baseData, to: '0xRecipientAddress00000000000000000000000000', tokenSymbol: 'USDC', value: '0' };
      case 'contract_interaction':
        return { ...baseData, contractAddress: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', contractAge: 1095 };
      case 'approval':
        return { ...baseData, spender: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', value: '0', contractAge: 1095 };
      case 'swap':
        return { ...baseData, contractAddress: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', value: '0', contractAge: 1095 };
      case 'suspicious':
        return { ...baseData, to: '0xBadContractAddress0000000000000000000000', verified: false, honeypot: true, contractAge: 2 };
      default:
        return baseData;
    }
  }

  /**
   * Validate transaction hash format
   * @param {string} txHash - Transaction hash to validate
   * @returns {boolean} True if valid
   */
  isValidTxHash(txHash) {
    return /^0x[a-fA-F0-9]{64}$/.test(txHash);
  }

  /**
   * Build analysis prompt for AI
   * @param {Object} txData - Transaction data
   * @param {Object} riskAnalysis - Risk analysis result
   * @returns {string} Formatted prompt
   */
  buildAnalysisPrompt(txData, riskAnalysis) {
    const riskSummary = riskAnalysis.reasons.join(', ');
    return `Analyze this blockchain transaction and explain in 2-3 sentences what it does and any risks. Be concise and clear for a non-technical user.

Transaction Details:
- Type: ${txData.type}
- From: ${txData.from}
- To: ${txData.to}
- Value: ${txData.value} ETH
- Contract: ${txData.contractAddress || 'N/A'}
- Function: ${txData.methodName || 'N/A'}

Security Analysis:
- Risk Level: ${riskAnalysis.level.toUpperCase()}
- Key Risk Factors: ${riskSummary}

Provide a clear, actionable explanation.`;
  }

  /**
   * Call OpenAI API for real LLM integration
   * @param {string} prompt - Prompt for the AI
   * @returns {Promise<string>} AI response
   */
  async callOpenAI(prompt) {
    if (!this.apiKey) throw new Error('OpenAI API key not configured');
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a blockchain security expert. Analyze transactions and explain risks clearly for non-technical users. Be concise but thorough about security implications.' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 150,
          temperature: 0.2
        })
      });
      if (!response.ok) throw new Error(`API request failed: ${response.status}`);
      const data = await response.json();
      return data.choices[0].message.content.trim();
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const transactionService = new TransactionService();
