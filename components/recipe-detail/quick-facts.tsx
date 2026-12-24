export type QuickFact = { label: string; value: string }

/**
 * The quick-facts row under a recipe's summary. Presentation packets emit the
 * same markup as a string (lib/packet-render.ts); both use .rpc-facts.
 */
export function QuickFacts({ facts }: { facts: QuickFact[] }) {
  return (
    <ul className="rpc-facts" data-block="quick-facts">
      {facts.map(({ label, value }) => (
        <li key={label}>
          <span className="rpc-fact-label">{label}</span>
          <span className="rpc-fact-value">{value}</span>
        </li>
      ))}
    </ul>
  )
}
