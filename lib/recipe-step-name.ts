// Ported from the approved Cook Brazil PR #12. Only the JSON-LD name changes;
// the canonical instruction and its position are preserved by each caller.
const NUMBERED_STEP_TITLE = /^\s*(?:step\s+\d+\b|\d+\s*[.):]\s*)/i

export function recipeStepName(step: {
  phaseTitle?: unknown
  instruction: string
  stepNumber: number
}): string {
  const heading = String(step.phaseTitle ?? '')
  if (heading.trim() && !NUMBERED_STEP_TITLE.test(heading)) return heading

  const words = step.instruction.trim().split(/\s+/)
  const prefix: string[] = []
  for (const word of words) {
    if ([...prefix, word].join(' ').length > 60) break
    prefix.push(word)
  }
  // Avoid ending a clipped phrase on a dangling connective.
  if (prefix.length < words.length) {
    while (prefix.length > 1 && /^(?:a|an|the|and|or|but|to|for|with|over|in|into|on|of|at|while|until)$/i.test(prefix.at(-1)!)) {
      prefix.pop()
    }
  }
  const name = prefix.join(' ')
  if (!name || NUMBERED_STEP_TITLE.test(name)) {
    throw new Error(`Cannot derive a descriptive name for recipe step ${step.stepNumber}`)
  }
  return name
}
