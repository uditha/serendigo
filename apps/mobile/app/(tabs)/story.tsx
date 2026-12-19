import { Image, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { Feather } from '@expo/vector-icons'
import { useAuthStore } from '@/src/stores/authStore'
import { fetchStory } from '@/src/services/story'
import { fetchLeaderboard } from '@/src/services/leaderboard'
import { WORLD_COLORS } from '@/src/constants/world'
import { Action, art, CoverPhoto, ink, lime, muted, Round, s, useStatus } from '@/src/inside/ui'
import { useArcs } from '@/src/hooks/useArcs'

const categories = ['taste', 'wild', 'move', 'roots', 'restore'] as const

export default function Journal() {
  useStatus(false)
  const { top } = useSafeAreaInsets()
  const { user, isLoggedIn } = useAuthStore()
  const { data: arcs = [] } = useArcs()
  const story = useQuery({ queryKey: ['story', user?.id], queryFn: fetchStory, enabled: isLoggedIn })
  const leaders = useQuery({
    queryKey: ['leaderboard', 'all'],
    queryFn: () => fetchLeaderboard('all'),
    enabled: isLoggedIn,
  })
  const journeys = story.data?.journeys ?? []
  const xp = story.data?.xp
  return (
    <ScrollView
      style={s.white}
      contentContainerStyle={[s.pad, { paddingTop: top + 18, paddingBottom: 30 }]}
      refreshControl={
        isLoggedIn ? (
          <RefreshControl
            refreshing={story.isRefetching}
            onRefresh={() => {
              story.refetch()
              leaders.refetch()
            }}
          />
        ) : undefined
      }
    >
      <View style={s.split}>
        <Text style={s.title}>Journal</Text>
        <Round active label="Find a route" icon="plus" onPress={() => router.push('/arc')} />
      </View>
      <View style={[s.split, s.divider, { marginTop: 12, marginBottom: 22 }]}>
        <Text style={s.label}>My journeys</Text>
        <Pressable
          style={[s.row, { minHeight: 48 }]}
          accessibilityRole="button"
          onPress={() => router.push('/discover')}
        >
          <Text style={s.label}>Community</Text>
          <Feather name="arrow-up-right" size={17} color={ink} />
        </Pressable>
      </View>
      {isLoggedIn && story.isLoading ? (
        <Text style={s.meta}>Loading journeys…</Text>
      ) : isLoggedIn && story.error ? (
        <Action label="Reload journal" dark onPress={() => story.refetch()} />
      ) : !isLoggedIn || !journeys.length ? (
        <View style={s.stack}>
          <View style={{ width: '100%', aspectRatio: 1.22, borderRadius: 24, overflow: 'hidden' }}>
            <Image source={art.mirissa} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          </View>
          <Text style={s.h2}>Your first entry</Text>
          <Text style={s.body}>
            Take a photo at a stop and add a note. Your memories will appear here, grouped by route.
          </Text>
          <Action
            dark
            label={isLoggedIn ? 'Discover routes' : 'Sign in to begin'}
            onPress={() => (isLoggedIn ? router.navigate('/') : router.push('/(auth)/login'))}
          />
        </View>
      ) : (
        journeys.map((j) => {
          const arc = arcs.find((a) => a.id === j.arcId)
          const date = new Date(j.enrolledAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
          return (
            <View key={j.arcId} style={[s.divider, { gap: 13, paddingBottom: 24, marginBottom: 24 }]}>
              <View style={s.split}>
                <Text style={s.kicker}>{date}</Text>
                <Text style={s.meta}>
                  {j.isComplete
                    ? 'Complete'
                    : j.capturedChapters + ' of ' + j.totalChapters + ' captured'}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                style={{ gap: 12 }}
                onPress={() =>
                  router.push(j.capturedChapters ? `/arc/${j.arcId}/captures` : `/arc/${j.arcId}`)
                }
              >
                <CoverPhoto
                  arc={arc ?? j}
                  style={{ width: '100%', aspectRatio: 1.65, borderRadius: 23 }}
                />
                <View style={s.split}>
                  <Text style={[s.h3, s.fill, { fontSize: 22 }]}>{j.title}</Text>
                  <Feather name="arrow-up-right" size={20} color={ink} />
                </View>
                {j.capturedChapters > 0 && <Text style={s.meta}>View photos and notes</Text>}
              </Pressable>
              {!j.isComplete && (
                <Action label="Continue quest" dark onPress={() => router.push(`/arc/${j.arcId}`)} />
              )}
            </View>
          )
        })
      )}
      {isLoggedIn && xp && (
        <View style={[s.stack, { marginTop: 22 }]}>
          <View style={s.split}>
            <Text style={s.h3}>Experience</Text>
            <Text style={s.label}>{xp.total} XP</Text>
          </View>
          {categories.map((key) => (
            <View style={s.row} key={key}>
              <Text style={[s.meta, { width: 62, textTransform: 'capitalize' }]}>{key}</Text>
              <View style={[s.fill, { height: 6, borderRadius: 3, backgroundColor: '#ECEFEA' }]}>
                <View
                  style={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: WORLD_COLORS[key.toUpperCase()] ?? lime,
                    width: `${(100 * xp[key]) / Math.max(...categories.map((k) => xp[k]), 100)}%`,
                  }}
                />
              </View>
              <Text style={s.label}>{xp[key]}</Text>
            </View>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/leaderboard')}
            style={[s.split, { minHeight: 60 }]}
          >
            <View style={[s.fill, { gap: 3 }]}>
              <Text style={s.h3}>Top explorers</Text>
              <Text style={s.meta}>
                {leaders.data
                  ?.slice(0, 3)
                  .map((x) => x.name || 'Traveller')
                  .join(' · ') || 'See leaderboard'}
              </Text>
            </View>
            <Feather size={19} name="chevron-right" color={muted} />
          </Pressable>
        </View>
      )}
    </ScrollView>
  )
}
