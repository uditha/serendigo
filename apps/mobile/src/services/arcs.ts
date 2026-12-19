import { ApiError, fetchFromApi } from './api'

export interface ArcProgress {
  id: string
  userId: string
  arcId: string
  enrolledAt: string
  completedAt: string | null
  totalChapters: number
  completedChapters: number
  completedChapterIds: string[]
  isComplete: boolean
}

export async function fetchArcProgress(arcId: string): Promise<ArcProgress | null> {
  try {
    const res = await fetchFromApi<{ data: ArcProgress }>(`/api/arcs/${arcId}/progress`)
    return res.data
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export async function enrollInArc(arcId: string) {
  await fetchFromApi(`/api/arcs/${arcId}/enroll`, { method: 'POST' })
  // Enrolment returns just the membership row. Read progress before deciding which stop to open.
  const progress = await fetchArcProgress(arcId)
  if (!progress) throw new Error('Could not confirm your progress. Try again.')
  return progress
}
