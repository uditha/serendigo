import { ScrollView, Pressable, Text, View } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { useArcs } from '@/src/hooks/useArcs'
import { Action, CoverPhoto, Round, s, useStatus, lime, ink } from '@/src/inside/ui'
import { useSaved } from '@/src/inside/useSaved'

export default function Saved() {
  useStatus(false)
  const { top } = useSafeAreaInsets()
  const { data = [], isLoading, error, refetch } = useArcs()
  const saved = useSaved()
  const items = saved.ids.flatMap((id) => data.filter((item) => item.id === id))
  return (
    <ScrollView style={s.white} contentContainerStyle={[s.pad, { flexGrow: 1, paddingTop: top + 18 }]}>
      <Text style={s.title}>Saved</Text>
      <Text style={[s.meta, { marginTop: 6, marginBottom: 18 }]}>
        Your favourite routes on this device
      </Text>
      {error || saved.error ? (
        <Action
          label="Try again"
          onPress={() => {
            refetch()
            saved.refetch()
          }}
        />
      ) : isLoading || saved.loading ? (
        <Text style={s.meta}>Loading routes…</Text>
      ) : items.length ? (
        items.map((arc) => (
          <View key={arc.id} style={[s.split, s.divider, { paddingVertical: 15 }]}>
            <Pressable
              accessibilityRole="button"
              style={[s.fill, s.row, { gap: 14 }]}
              onPress={() => router.push(`/arc/${arc.id}`)}
            >
              <CoverPhoto arc={arc} style={{ width: 74, height: 82, borderRadius: 17 }} />
              <View style={s.fill}>
                <Text style={s.h3}>{arc.title}</Text>
                <Text style={[s.meta, { marginTop: 5 }]}>
                  {arc.chapters.length} stops · {arc.district || 'Sri Lanka'}
                </Text>
              </View>
            </Pressable>
            <Round
              icon="heart"
              active
              label={'Remove ' + arc.title + ' from saved'}
              onPress={() => saved.toggle(arc.id)}
            />
          </View>
        ))
      ) : (
        <View style={[s.fill, s.stack, s.center, { paddingBottom: 65 }]}>
          <View style={[s.center, { width: 70, height: 70, borderRadius: 35, backgroundColor: lime }]}>
            <Feather name="heart" size={31} color={ink} />
          </View>
          <Text style={s.h3}>Save a trip for later</Text>
          <Text style={[s.body, { textAlign: 'center' }]}>
            Tap the heart on a route to keep it here.
          </Text>
          <Action dark label="Discover routes" onPress={() => router.navigate('/')} />
        </View>
      )}
    </ScrollView>
  )
}
