import { useState } from 'react'
import { Image, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useQuery } from '@tanstack/react-query'
import { fetchFromApi } from '@/src/services/api'
import { useAuthStore } from '@/src/stores/authStore'
import { Action, goBack, ink, lime, Message, muted, paper, Round, s, useStatus } from '@/src/inside/ui'

interface Capture {
  id: string
  photoUrl: string
  note: string | null
  coinsEarned: number
  capturedAt: string
  isPublic?: boolean
}
interface Entry {
  id: string
  order: number
  title: string
  coinReward: number
  capture: Capture | null
}
interface MyCaptures {
  arc: { id: string; title: string; worldType: string }
  chapters: Entry[]
}

function Memory({ item, capture }: { item: Entry; capture: Capture }) {
  const [failed, setFailed] = useState(false)
  return (
    <View style={[s.divider, { paddingVertical: 24, gap: 12 }]}>
      <View style={s.split}>
        <Text style={s.kicker}>
          {new Date(capture.capturedAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </Text>
        {typeof capture.isPublic === 'boolean' && (
          <View style={s.row}>
            <Feather name={capture.isPublic ? 'globe' : 'lock'} color={muted} size={14} />
            <Text style={s.meta}>{capture.isPublic ? 'Community' : 'Private'}</Text>
          </View>
        )}
      </View>
      <View
        style={[
          s.center,
          { borderRadius: 22, overflow: 'hidden', aspectRatio: 1.22, backgroundColor: paper },
        ]}
      >
        {failed ? (
          <Text style={s.meta}>Photo unavailable</Text>
        ) : (
          <Image
            source={{ uri: capture.photoUrl }}
            accessibilityLabel={item.title}
            style={{ width: '100%', height: '100%' }}
            onError={() => setFailed(true)}
          />
        )}
      </View>
      <Text style={[s.h3, { fontSize: 23, lineHeight: 29 }]}>{item.title}</Text>
      {!!capture.note && <Text style={s.body}>{capture.note}</Text>}
      <View style={s.row}>
        <Feather name="flag" size={15} color={muted} />
        <Text style={s.meta}>Stop {String(item.order).padStart(2, '0')}</Text>
        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: muted }} />
        <Text style={s.meta}>+{capture.coinsEarned} coins</Text>
      </View>
    </View>
  )
}

export default function Captures() {
  useStatus(false)
  const { id } = useLocalSearchParams<{ id: string }>()
  const { top, bottom } = useSafeAreaInsets()
  const userId = useAuthStore((state) => state.user?.id)
  const { data, isLoading, isRefetching, error, refetch } = useQuery({
    queryKey: ['arc-captures', id, userId],
    queryFn: () => fetchFromApi<{ data: MyCaptures }>(`/api/arcs/${id}/my-captures`).then((r) => r.data),
    enabled: !!id && !!userId,
  })
  if (!userId) return <Message title="Sign in to see your journal." back={goBack} />
  if (!data)
    return (
      <Message
        title={isLoading ? 'Loading photos…' : 'Could not open this journal'}
        busy={isLoading}
        retry={error ? () => refetch() : undefined}
        back={goBack}
      />
    )
  const entries = data.chapters
    .flatMap((item) => (item.capture ? [{ item, capture: item.capture }] : []))
    .sort((a, b) => Date.parse(b.capture.capturedAt) - Date.parse(a.capture.capturedAt))
  const remaining = data.chapters.filter((c) => !c.capture)
  return (
    <View style={[s.fill, s.white, { paddingTop: top + 6 }]}>
      <View style={[s.split, { paddingHorizontal: 15, paddingBottom: 12 }]}>
        <Round label="Back" icon="arrow-left" light onPress={goBack} />
        <Text style={s.h3}>Journal</Text>
        <Round label="View route" icon="flag" active onPress={() => router.dismissTo(`/arc/${id}`)} />
      </View>
      <ScrollView
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        contentContainerStyle={[s.pad, { paddingBottom: bottom + 24 }]}
      >
        <Text style={s.kicker}>
          {entries.length} of {data.chapters.length} stops · {data.arc.worldType}
        </Text>
        <Text style={[s.h2, { marginTop: 8 }]}>{data.arc.title}</Text>
        {entries.map(({ item, capture }) => (
          <Memory key={capture.id} item={item} capture={capture} />
        ))}
        {remaining.length > 0 ? (
          <View style={{ gap: 6, marginTop: 24 }}>
            <Text style={s.kicker}>Still to visit</Text>
            {remaining.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                style={[s.row, s.divider, { paddingVertical: 15, gap: 12 }]}
                onPress={() => router.push(`/arc/${id}/chapter/${item.id}`)}
              >
                <View
                  style={[s.center, { width: 32, height: 32, borderRadius: 16, backgroundColor: lime }]}
                >
                  <Text style={s.label}>{item.order}</Text>
                </View>
                <View style={s.fill}>
                  <Text style={s.h3}>{item.title}</Text>
                  <Text style={s.meta}>{item.coinReward} coins</Text>
                </View>
                <Feather name="chevron-right" color={ink} size={18} />
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={{ marginTop: 24 }}>
            <Action
              dark
              label="View collection"
              onPress={() => {
                router.dismissAll()
                router.navigate('/(tabs)/passport')
              }}
            />
          </View>
        )}
      </ScrollView>
    </View>
  )
}
