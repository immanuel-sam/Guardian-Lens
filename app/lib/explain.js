function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)) }

export async function explainTxPlainEnglish(txMeta) {
  const useLLM = process.env.NEXT_PUBLIC_USE_FREE_LLM === 'true' || process.env.USE_FREE_LLM === 'true'
  const endpoint = process.env.NEXT_PUBLIC_FREE_LLM_ENDPOINT || process.env.FREE_LLM_ENDPOINT
  const apiKey = process.env.NEXT_PUBLIC_FREE_LLM_API_KEY || process.env.FREE_LLM_API_KEY

  if (useLLM && endpoint) {
    try {
      const controller = new AbortController()
      const p = fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
        body: JSON.stringify({
          inputs: `Explain in 1 paragraph what this transaction does and any risks in simple words: ${JSON.stringify({
            type: txMeta?.type,
            value: txMeta?.value,
            gasPrice: txMeta?.gasPrice,
            from: txMeta?.from,
            to: txMeta?.to,
            method: txMeta?.methodName,
          })}`,
          parameters: { max_new_tokens: 120, temperature: 0.3 }
        }),
        signal: controller.signal,
      })
      const res = await Promise.race([p, timeout(2000)])
      if (res && res.ok) {
        const data = await res.json()
        // Try a few common inference response shapes
        const text = Array.isArray(data) ? (data[0]?.generated_text || data[0]?.text) : (data?.generated_text || data?.text)
        if (text) return String(text)
      }
    } catch (e) {
      // fall back to template
    }
  }

  // Template fallback by type
  const t = (msg) => msg + ' This is an automated summary; verify details in the explorer before signing.'
  switch (txMeta?.type) {
    case 'token_transfer':
      return t('This transaction transfers tokens between two addresses. It looks like a standard token transfer with typical gas usage.')
    case 'approval':
      return t('This grants a contract permission to spend your tokens. Only approve trusted contracts and consider using limited allowances.')
    case 'contract_interaction':
      return t('This interacts with a smart contract method. Review the contract address and method to ensure it matches your intention.')
    case 'swap':
      return t('This swaps one token for another using a DEX router. Check minimum output and slippage settings before proceeding.')
    case 'suspicious':
      return t('Warning: this shows suspicious patterns such as high gas, unknown/unverified contract, or zero-address involvement. Proceed with extreme caution.')
    default:
      return t('This appears to be a standard blockchain operation. No immediate red flags detected.')
  }
}


