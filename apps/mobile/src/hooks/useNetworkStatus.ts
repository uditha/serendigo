import { useEffect, useState } from 'react'
import NetInfo, { NetInfoState } from '@react-native-community/netinfo'

// In development, the local API can be available even without internet access.
const localAPI =
  __DEV__ &&
  /^https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)(?:[:/]|$)/.test(
    process.env.EXPO_PUBLIC_API_URL ?? '',
  )

export function apiOffline({
  isConnected,
  isInternetReachable,
}: Pick<NetInfoState, 'isConnected' | 'isInternetReachable'>) {
  return isConnected === false || (!localAPI && isInternetReachable === false)
}

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(null)

  useEffect(() => {
    // Get initial state
    NetInfo.fetch().then((state: NetInfoState) => {
      setIsConnected(state.isConnected)
      setIsInternetReachable(state.isInternetReachable)
    })

    // Subscribe to changes
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setIsConnected(state.isConnected)
      setIsInternetReachable(state.isInternetReachable)
    })

    return unsubscribe
  }, [])

  const offline = apiOffline({ isConnected, isInternetReachable })

  return { isConnected, isInternetReachable, offline }
}
