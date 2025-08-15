let memory = []

export function getRiskByHash(hash) {
  return memory.find((r) => r.txHash.toLowerCase() === hash.toLowerCase())
}

export function listRecentRisks(limit = 10) {
  return memory.slice(-limit).reverse()
}

export function reportRisk({ txHash, score, level, reporter, timestamp }) {
  const item = { txHash, score, riskLevel: level, reporter, timestamp }
  memory.push(item)
  return item
}

// To switch to on-chain later (example outline):
// import { ethers } from 'ethers'
// import RiskRegistryAbi from '../contracts/RiskRegistry.json'
// export async function reportRiskOnChain(provider, { txHash, score, level }) {
//   const signer = provider.getSigner()
//   const contract = new ethers.Contract(CONTRACT_ADDRESS, RiskRegistryAbi, signer)
//   const tx = await contract.reportRisk(txHash, score, level)
//   await tx.wait()
// }


