function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function addr() { return '0x' + Array.from({ length: 40 }, () => '0123456789abcdef'[rand(0,15)]).join('') }

export function generateMockTx() {
  const types = ['token_transfer', 'contract_interaction', 'approval', 'swap', 'suspicious']
  const type = pick(types)

  const base = {
    hash: '0x' + Array.from({ length: 64 }, () => '0123456789abcdef'[rand(0,15)]).join(''),
    from: addr(),
    to: addr(),
    value: (Math.random() * 5).toFixed(3),
    gasPrice: rand(5, 250),
    gasLimit: 21000 + rand(0, 150000),
    nonce: rand(0, 1000),
    type,
    timestamp: Date.now(),
    blockNumber: rand(100000, 999999),
  }

  if (type === 'token_transfer') {
    return { ...base, tokenAddress: addr(), tokenSymbol: 'USDC', tokenAmount: String(rand(10, 1000)) }
  }
  if (type === 'contract_interaction') {
    return { ...base, contractAddress: addr(), contractName: 'Router', methodName: 'swapExactTokensForTokens', verified: true }
  }
  if (type === 'approval') {
    return { ...base, tokenAddress: addr(), spender: addr(), amount: String(rand(1e18, 1e21)) }
  }
  if (type === 'swap') {
    return { ...base, contractAddress: addr(), tokenIn: addr(), tokenOut: addr(), amountIn: String(rand(1, 100)), amountOutMin: String(rand(1, 100)) }
  }
  if (type === 'suspicious') {
    return { ...base, gasPrice: rand(150, 300), value: String(rand(10, 50)), to: '0x0000000000000000000000000000000000000000', contractAddress: addr(), verified: false }
  }

  return base
}


