import AsyncStorage from '@react-native-async-storage/async-storage'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/src/stores/authStore'
import { Alert } from 'react-native'

export function useSaved() {
  const user = useAuthStore((state) => state.user)
  const key = 'inside.saved.' + (user?.id ?? 'guest')
  const queryKey = ['inside-saved', key]
  const client = useQueryClient()
  const saved = useQuery({
    queryKey,
    staleTime: Infinity,
    queryFn: async (): Promise<string[]> => {
      const ids: unknown = JSON.parse((await AsyncStorage.getItem(key)) || '[]')
      return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []
    },
  })
  const toggle = useMutation({
    scope: { id: key },
    retry: false,
    mutationFn: async (id: string) => {
      const ids = client.getQueryData<string[]>(queryKey)
      if (!ids) throw new Error('Saved quests unavailable')
      const updated = ids.includes(id) ? ids.filter((item) => item !== id) : [id, ...ids]
      await AsyncStorage.setItem(key, JSON.stringify(updated))
      client.setQueryData(queryKey, updated)
    },
    onError: () =>
      Alert.alert('Could not save this quest', 'Try again when your device storage is available.'),
  })
  return {
    ids: saved.data ?? [],
    loading: saved.isLoading,
    error: saved.error,
    refetch: saved.refetch,
    toggle: toggle.mutate,
  }
}
