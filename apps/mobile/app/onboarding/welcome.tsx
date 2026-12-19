import { Image, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuthStore } from '@/src/stores/authStore'
import { destination, selection } from '@/src/inside/journey'
import { art, Mark, Shade, s, lime, ink, useStatus } from '@/src/inside/ui'

export default function Welcome() {
  useStatus(true)
  const { top, bottom } = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const params = selection(useLocalSearchParams())
  const setIsLocal = useAuthStore((store) => store.setIsLocal)
  function start(local: boolean) {
    setIsLocal(local)
    router.replace({ pathname: '/onboarding/quiz', params })
  }
  const target = destination(params)
  return (
    <View style={[s.fill, s.ink]}>
      <Image source={art.mirissa} style={{ position: 'absolute', width: '100%', height: '100%' }} />
      <Shade />
      <ScrollView
        contentContainerStyle={[
          s.pad,
          { flexGrow: 1, paddingTop: top + 8, paddingBottom: Math.max(22, bottom) },
        ]}
      >
        <View style={s.split}>
          <Mark />
          <Pressable
            accessibilityRole="button"
            onPress={() => router.dismissTo(target ?? '/')}
            style={s.pill}
          >
            <Text style={[s.label, s.light]}>Skip setup</Text>
          </Pressable>
        </View>
        <View style={{ marginTop: 'auto', paddingTop: height * 0.18, gap: 16 }}>
          <Text style={[s.kicker, s.lime]}>Your first trip</Text>
          <Text style={[s.title, s.light, { fontSize: 44, lineHeight: 48 }]}>
            How do you know Sri Lanka<Text style={s.lime}>?</Text>
          </Text>
          <Text style={[s.body, s.light]}>
            Choose a route, take a photo at each stop and collect stamps for your passport.
          </Text>
          {([true, false] as const).map((local) => (
            <Pressable
              key={String(local)}
              accessibilityRole="button"
              onPress={() => start(local)}
              style={({ pressed }) => [
                s.split,
                {
                  paddingHorizontal: 20,
                  minHeight: 62,
                  borderRadius: 32,
                  backgroundColor: local ? '#202524' : lime,
                },
                pressed && s.press,
              ]}
            >
              <Feather name={local ? 'home' : 'compass'} size={21} color={local ? 'white' : ink} />
              <Text style={[s.fill, s.h3, local && s.light]}>
                {local ? 'I live here' : 'I’m visiting'}
              </Text>
              <Feather name="arrow-right" color={local ? lime : ink} size={20} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}
