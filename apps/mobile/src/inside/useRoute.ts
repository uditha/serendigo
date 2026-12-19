import { Alert } from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchFromApi } from '@/src/services/api'
import { enrollInArc, fetchArcProgress } from '@/src/services/arcs'
import { useAuthStore } from '@/src/stores/authStore'

export interface Chapter {
  id: string
  order: number
  title: string
  coverImage: string | null
  loreText: string | null
  coinReward: number
  xpCategory: string
  radiusMeters: number
  lat: number
  lng: number
  beforeYouGo: {
    bestTime?: string
    dresscode?: string
    entryFee?: string
    etiquette?: string
  } | null
}

interface ArcCreator {
  id: string
  name: string
  bio: string | null
  photo: string | null
  instagram: string | null
  website: string | null
  slug: string
}

export interface ArcDetail {
  id: string
  title: string
  slug: string
  worldType: string
  district: string | null
  province: string
  narratorName: string | null
  introText: string | null
  coverImage: string | null
  isPublished: boolean
  chapters: Chapter[]
  creator: ArcCreator | null
}

export function useRoute(id: string) {
  const { user, isLoggedIn } = useAuthStore()
  const route = useQuery({
    queryKey: ['arc', id],
    queryFn: () =>
      fetchFromApi<{ success: boolean; data: ArcDetail }>(`/api/arcs/${id}`).then((res) => res.data),
    enabled: !!id,
  })
  const client = useQueryClient()
  const progressKey = ['arc-progress', id, user?.id]
  const progressQuery = useQuery({
    queryKey: progressKey,
    queryFn: () => fetchArcProgress(id),
    enabled: isLoggedIn && !!id,
    retry: false,
  })
  const enrollment = useMutation({
    mutationFn: () => enrollInArc(id),
    retry: false,
    onSuccess: (progress) => {
      client.setQueryData(progressKey, progress)
      client.invalidateQueries({ queryKey: ['story'] })
      client.invalidateQueries({ queryKey: ['arcs'] })
    },
    onError: (error: Error) => Alert.alert('Could not start this quest', error.message),
  })
  return {
    ...route,
    progress: progressQuery.data,
    progressLoading: progressQuery.isLoading || enrollment.isPending,
    progressError: progressQuery.error,
    retryProgress: progressQuery.refetch,
    enrollment,
    isLoggedIn,
  }
}
