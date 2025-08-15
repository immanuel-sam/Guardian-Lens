// --- Constants and Mock Data ---
const RISKY_PATTERNS = {
  contracts: new Set(['0x0000000000000000000000000000000000000000']),
  methods: new Set(['0x40c10f19', '0x8da5cb5b']),
};

const COMMUNITY_SCORES = new Map([
  ['0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', 95],
  ['0xE592427A0AEce92De3Edee1F18E0157C05861564', 90],
  ['0x1111111254EEB25477B68fb85Ed929f73A960582', 85],
]);

// --- Risk Analysis Modules ---

function analyzeTransactionType(type, state) {
  const typeRisks = {
    suspicious: { score: 50, reason: '🚨 Multiple suspicious patterns detected' },
    approval: { score: 25, reason: '⚠️ Token approval grants spending permission' },
    contract_interaction: { score: 15, reason: '🔗 Smart contract interaction' },
    swap: { score: 8, reason: '🔄 DEX swap transaction' },
    token_transfer: { score: 3, reason: '💸 Token transfer' },
  };

  if (typeRisks[type]) {
    state.score += typeRisks[type].score;
    state.riskFactors.transaction += typeRisks[type].score;
    state.reasons.push(typeRisks[type].reason);
  }
}

function analyzeValue(value, state) {
  if (value > 10) {
    state.score += 20;
    state.riskFactors.transaction += 20;
    state.reasons.push('💰 Very high value transfer');
  } else if (value > 1) {
    state.score += 10;
    state.riskFactors.transaction += 10;
    state.reasons.push('💰 High value transfer');
  }
}

function analyzeContract(txMeta, state) {
  const contractAddress = txMeta?.contractAddress || txMeta?.to;
  if (!contractAddress) return;

  if (RISKY_PATTERNS.contracts.has(contractAddress)) {
    state.score += 40;
    state.riskFactors.contract += 40;
    state.reasons.push('🔴 Known risky contract detected');
  }

  // Community Trust Score
  const trustScore = COMMUNITY_SCORES.get(contractAddress);
  if (trustScore !== undefined) {
    const trustRisk = Math.max(0, 100 - trustScore) / 5;
    state.score += trustRisk;
    state.riskFactors.community += trustRisk;
    if (trustScore < 50) state.reasons.push(`🔴 Low community trust (${trustScore}%)`);
    else if (trustScore < 80) state.reasons.push(`🟡 Moderate community trust (${trustScore}%)`);
    else state.reasons.push(`🟢 High community trust (${trustScore}%)`);
  } else if (!txMeta?.verified) {
    state.score += 25;
    state.riskFactors.contract += 25;
    state.reasons.push('❓ Unverified contract');
  }

  // Honeypot check (basic)
  if (txMeta.honeypot) {
    state.score += 60;
    state.riskFactors.contract += 60;
    state.reasons.push('🍯 Potential honeypot contract');
  }

  // Contract age check
  if (txMeta.contractAge !== undefined) {
    if (txMeta.contractAge < 7) { // Less than a week old
      state.score += 20;
      state.riskFactors.contract += 20;
      state.reasons.push(`⏳ New contract (${txMeta.contractAge} days old)`);
    }
  }
}

function analyzeMethod(txMeta, state) {
  if (txMeta?.data && txMeta.data.length >= 10) {
    const methodSig = txMeta.data.slice(0, 10);
    if (RISKY_PATTERNS.methods.has(methodSig)) {
      state.score += 20;
      state.riskFactors.contract += 20;
      state.reasons.push('⚠️ Potentially risky method call');
    }
  }
}

// --- Main Risk Computation Function ---

export function computeRiskScore(txMeta) {
  const state = {
    score: 0,
    reasons: [],
    riskFactors: { transaction: 0, contract: 0, community: 0, behavioral: 0 },
  };

  analyzeTransactionType(txMeta?.type, state);
  analyzeValue(Number(txMeta?.value) || 0, state);
  analyzeContract(txMeta, state);
  analyzeMethod(txMeta, state);

  // Final normalization and categorization
  state.score = Math.min(state.score, 100);
  const { level, recommendation } = getRiskCategory(state.score);

  return {
    score: Math.round(state.score),
    level,
    reasons: state.reasons,
    riskFactors: state.riskFactors,
    trustScore: COMMUNITY_SCORES.get(txMeta?.contractAddress || txMeta?.to) || null,
    recommendation,
  };
}

function getRiskCategory(score) {
  if (score < 15) return { level: 'low', recommendation: 'Transaction appears safe. Standard precautions apply.' };
  if (score < 35) return { level: 'medium', recommendation: 'Review transaction details carefully before proceeding.' };
  if (score < 70) return { level: 'high', recommendation: 'High risk detected. Verify all details and consider alternatives.' };
  return { level: 'critical', recommendation: 'CRITICAL RISK: Do not proceed unless you fully understand the implications.' };
}


