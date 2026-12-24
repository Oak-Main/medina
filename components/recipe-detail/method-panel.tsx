import type { RecipeDetail } from '@/lib/recipe-details'

/** Set a step's own opening label ("Boil: …") in bold; the words are unchanged. */
function StepText({ step }: { step: string }) {
  const label = /^[A-Z][A-Za-z& ]{1,24}:(?= )/.exec(step)?.[0]
  if (!label) return <>{step}</>
  return (
    <>
      <strong className="font-serif text-lg font-semibold text-foreground">{label}</strong>
      {step.slice(label.length)}
    </>
  )
}

export function MethodPanel({ detail }: { detail: RecipeDetail }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.4em] text-primary">Method</p>
      <h2 className="mt-3 font-serif text-2xl tracking-tight text-balance sm:text-3xl">
        How it comes together
      </h2>
      <ol className="mt-4">
        {detail.method.map((step, i) => (
          <li key={i} className="flex gap-4 border-b border-border/60 py-4 last:border-b-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/50 font-serif text-sm text-primary">
              {i + 1}
            </span>
            <p className="pt-0.5 text-base leading-relaxed text-foreground/90 text-pretty">
              <StepText step={step} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
