import { Tabs } from 'expo-router'
import { Feather } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { font, ink, lime, type Icon } from '@/src/inside/ui'

function tab(title: string, icon: Icon) {
  return {
    title,
    tabBarIcon: ({ color }: { color: string }) => <Feather name={icon} color={color} size={21} />,
  }
}

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets()
  return (
    <Tabs
      screenOptions={({ route }) => {
        const dark = route.name === 'index' || route.name === 'passport'
        return {
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarLabelPosition: 'below-icon',
          tabBarLabelStyle: { fontFamily: font.bold, fontSize: 11 },
          tabBarActiveTintColor: dark ? lime : ink,
          tabBarInactiveTintColor: dark ? '#B4B7B6' : '#6B716F',
          tabBarStyle: {
            height: 64 + Math.max(bottom, 10),
            paddingTop: 7,
            paddingBottom: Math.max(bottom, 10),
            backgroundColor: dark ? ink : '#fff',
            borderTopColor: dark ? '#282B2B' : '#EBEDEB',
          },
        }
      }}
    >
      <Tabs.Screen name="index" options={tab('Discover', 'compass')} />
      <Tabs.Screen name="saved" options={tab('Saved', 'heart')} />
      <Tabs.Screen name="story" options={tab('Journal', 'book')} />
      <Tabs.Screen name="passport" options={tab('Collection', 'layers')} />
      <Tabs.Screen name="island" options={{ href: null }} />
    </Tabs>
  )
}
