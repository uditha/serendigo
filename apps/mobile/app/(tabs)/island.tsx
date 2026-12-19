import { Redirect } from 'expo-router'

// Keep old bookmarks working after retiring the standalone island map.
export default function IslandRedirect() {
  return <Redirect href="/" />
}
