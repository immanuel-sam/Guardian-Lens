'use client'

const DetailItem = ({ label, value }) => (
  <div className="flex justify-between items-start py-2 border-b border-retro-green/10">
    <dt className="text-sm text-retro-green/70 uppercase tracking-wider">{label}</dt>
    <dd className="text-sm text-right text-retro-green font-mono">
      {value || 'N/A'}
    </dd>
  </div>
);

export function TxSummaryCard({ tx }) {
  const short = (v = '') => (v?.length > 12 ? `${v.slice(0, 6)}...${v.slice(-4)}` : v)

  return (
    <div className="card-base" role="region" aria-label="Transaction summary">
      <h3 className="text-base font-bold text-retro-green tracking-widest mb-2 uppercase">Transaction Details</h3>
      <dl>
        <DetailItem label="Type" value={tx?.type?.replace('_', ' ') || 'Unknown'} />
        <DetailItem label="Value" value={tx?.value ? `${tx.value} ETH` : '0 ETH'} />
        <DetailItem label="From" value={short(tx?.from)} />
        <DetailItem label="To" value={short(tx?.to)} />
        <DetailItem label="Method" value={tx?.method} />
      </dl>
    </div>
  )
}


