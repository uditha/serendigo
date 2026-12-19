import { useAuthStore } from '@/src/stores/authStore'

const API_URL = process.env.EXPO_PUBLIC_API_URL

if (!API_URL) {
  console.warn('[API] EXPO_PUBLIC_API_URL not set — requests will fail')
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export async function fetchFromApi<T>(path: string, options?: RequestInit): Promise<T> {
  const token = useAuthStore.getState().token

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Origin: API_URL ?? 'http://localhost:3000',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new ApiError(response.status, body?.message ?? body?.error ?? `API error ${response.status}`)
  }
  return response.json()
}

export async function deleteAccount(): Promise<void> {
  await fetchFromApi('/api/user/account', { method: 'DELETE' })
}
