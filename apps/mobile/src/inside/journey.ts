// Only carry the selected route and stop through account setup.
export interface Selection {
  arcId?: string
  chapterId?: string
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]+$/.test(value)
}
export function selection({ arcId, chapterId }: Selection) {
  if (!validId(arcId)) return {}
  return validId(chapterId) ? { arcId, chapterId } : { arcId }
}
export function destination(params: Selection) {
  const { arcId, chapterId } = selection(params)
  if (!arcId) return undefined
  if (chapterId) return `/arc/${arcId}/chapter/${chapterId}` as const
  return `/arc/${arcId}` as const
}
export function nextStop<T extends { id: string }>(
  stops: T[],
  completed: string[],
  justCaptured?: string,
) {
  const seen = new Set(completed)
  if (justCaptured) seen.add(justCaptured)
  return stops.find((stop) => !seen.has(stop.id))
}
export const worlds = ['TASTE', 'WILD', 'MOVE', 'ROOTS', 'RESTORE'] as const
export type World = (typeof worlds)[number]
export function traveller(answers: World[]) {
  // First choice breaks a three-way tie.
  return answers.reduce((best, world) =>
    answers.filter((a) => a === world).length > answers.filter((a) => a === best).length ? world : best,
  )
}
