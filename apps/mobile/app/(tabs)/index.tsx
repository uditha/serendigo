import { useState } from 'react'
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  RefreshControl,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router, type Href } from 'expo-router'
import { Feather } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useArcs, type ArcPin } from '@/src/hooks/useArcs'
import { useFlashDeals } from '@/src/hooks/useFlashDeals'
import { fetchStory } from '@/src/services/story'
import { useAuthStore } from '@/src/stores/authStore'
import {
  Action,
  CoverPhoto,
  Mark,
  Message,
  Round,
  Shade,
  ink,
  lime,
  s,
  useStatus,
  type Icon,
} from '@/src/inside/ui'
import { useSaved } from '@/src/inside/useSaved'

export default function Discover() {
  useStatus(true)
  const { width, height } = useWindowDimensions()
  const { top, bottom } = useSafeAreaInsets()
  const { user, isLoggedIn, refreshUser } = useAuthStore()
  const { data = [], isLoading, error, refetch, isRefetching } = useArcs()
  const story = useQuery({ queryKey: ['story', user?.id], queryFn: fetchStory, enabled: isLoggedIn })
  const { data: deals } = useFlashDeals()
  const offerCount = deals?.filter((d) => new Date(d.expiresAt) > new Date()).length || 0
  const [menu, setMenu] = useState(false)
  const [index, setIndex] = useState(0)
  const saved = useSaved()
  const journeys = isLoggedIn ? (story.data?.journeys ?? []) : []
  const active = journeys.filter((j) => !j.isComplete)
  const preferred =
    data.find((a) => a.id === active[0]?.arcId) ??
    data.find((a) => a.worldType === user?.travellerCharacter) ??
    data.find((a) => a.slug === 'surf-south-coast')
  const arcs = preferred ? [preferred, ...data.filter((a) => a.id !== preferred.id)] : data
  const shortcuts: [Icon, string, Href][] = [
    ['compass', 'All routes', '/arc'],
    ['book', 'My journeys', '/(tabs)/story'],
    ['users', 'Community', '/discover'],
    ['zap', offerCount ? 'Flash deals · ' + offerCount : 'Flash deals', '/flash-deals'],
    ...(isLoggedIn
      ? ([
          ['grid', 'Scan to redeem', '/redeem/scan'],
          ['sliders', 'Travel quiz', '/onboarding/quiz'],
        ] as [Icon, string, Href][])
      : []),
    ['user', isLoggedIn ? 'Profile' : 'Sign in', isLoggedIn ? '/profile' : '/(auth)/login'],
  ]
  if (!arcs.length)
    return (
      <Message
        busy={isLoading}
        title={isLoading ? 'Finding routes…' : error ? 'Could not load routes' : 'No routes available'}
        retry={isLoading ? undefined : () => refetch()}
      />
    )
  const renderItem = ({ item: arc }: { item: ArcPin }) => {
    const savedHere = saved.ids.includes(arc.id)
    const journey = journeys.find((j) => j.arcId === arc.id)
    const title = arc.title.replace(/ the /i, (match) => match.trimEnd() + '\n').replace(/: /, ':\n')
    const size = Math.min(68, width * (title.length > 23 ? 0.122 : 0.145), height * 0.079)
    return (
      <View style={{ width, flex: 1 }}>
        <CoverPhoto arc={arc} style={[StyleSheet.absoluteFill, { bottom: height * 0.14 }]} />
        <Shade />
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              tintColor={lime}
              progressViewOffset={top + 60}
              onRefresh={() => {
                refetch()
                if (isLoggedIn) {
                  story.refetch()
                  refreshUser()
                }
              }}
            />
          }
          contentContainerStyle={[
            s.pad,
            { flexGrow: 1, justifyContent: 'flex-end', paddingTop: top + 94, paddingBottom: 24 },
          ]}
        >
          <View style={[s.row, { marginBottom: 12 }]}>
            <Feather name="map-pin" size={16} color="white" />
            <Text style={[s.label, s.light]}>{arc.district ? arc.district + ', ' : ''}Sri Lanka</Text>
          </View>
          <Text
            style={[s.hero, { fontSize: size, lineHeight: size * 1.08, letterSpacing: -size * 0.062 }]}
          >
            {title}
            <Text style={s.lime}>.</Text>
          </Text>
          <View style={[s.row, { marginVertical: 22, flexWrap: 'wrap' }]}>
            <Feather name="flag" size={16} color="white" />
            <Text style={[s.label, s.light]}>
              {arc.chapters.length} {arc.chapters.length === 1 ? 'stop' : 'stops'}
            </Text>
            <Text style={s.light}> · </Text>
            <Feather name="zap" size={16} color={lime} />
            <Text style={[s.label, s.lime, { textTransform: 'capitalize' }]}>
              {journey
                ? journey.isComplete
                  ? 'Complete'
                  : journey.capturedChapters + ' captured'
                : arc.worldType.toLowerCase()}
            </Text>
          </View>
          <View style={s.split}>
            <View style={s.fill}>
              <Action
                icon="arrow-up-right"
                label={journey && !journey.isComplete ? 'Continue quest' : 'View route'}
                onPress={() => router.push(`/arc/${arc.id}`)}
              />
            </View>
            <Round
              large
              active={savedHere}
              icon="heart"
              label={savedHere ? 'Remove from saved' : 'Save route'}
              onPress={() => saved.toggle(arc.id)}
            />
          </View>
        </ScrollView>
      </View>
    )
  }
  return (
    <View style={[s.fill, s.ink]}>
      <FlatList
        key={width}
        style={s.fill}
        data={arcs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        getItemLayout={(_, i) => ({ length: width, offset: i * width, index: i })}
        horizontal
        pagingEnabled
        initialNumToRender={2}
        windowSize={3}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
      />
      <View
        style={[s.split, { position: 'absolute', top: top + 10, left: 22, right: 22 }]}
        pointerEvents="box-none"
      >
        <Mark />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Browse routes and account"
          onPress={() => setMenu(true)}
          style={s.pill}
        >
          <Feather name="grid" size={16} color="white" />
          <Text style={[s.label, s.light]}>Browse</Text>
          <Feather name="chevron-down" color="white" size={16} />
        </Pressable>
      </View>
      {arcs.length > 1 && (
        <View
          pointerEvents="none"
          style={[s.row, { position: 'absolute', top: top + 76, left: 24, right: 24, gap: 4 }]}
        >
          {arcs.map((a, i) => (
            <View
              key={a.id}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                backgroundColor: i === index ? lime : '#ffffff55',
              }}
            />
          ))}
        </View>
      )}
      <Modal transparent visible={menu} animationType="slide" onRequestClose={() => setMenu(false)}>
        <View style={[s.fill, { justifyContent: 'flex-end', backgroundColor: '#070B0C6B' }]}>
          <Pressable
            accessibilityLabel="Close menu"
            style={StyleSheet.absoluteFill}
            onPress={() => setMenu(false)}
          />
          <ScrollView
            style={{
              flexGrow: 0,
              maxHeight: '87%',
              backgroundColor: 'white',
              borderTopLeftRadius: 32,
              borderTopRightRadius: 32,
            }}
            contentContainerStyle={[s.pad, { paddingBottom: bottom + 16 }]}
          >
            <View style={[s.split, { marginBottom: 10 }]}>
              <Text style={s.h2}>Browse</Text>
              <Round icon="x" light label="Close menu" onPress={() => setMenu(false)} />
            </View>
            {shortcuts.map(([icon, label, href]) => (
              <Pressable
                accessibilityRole="button"
                key={label}
                style={[s.row, s.divider, { gap: 16, minHeight: 58 }]}
                onPress={() => {
                  setMenu(false)
                  router.push(href)
                }}
              >
                <Feather name={icon} size={20} color={ink} />
                <Text style={[s.fill, s.h3]}>{label}</Text>
                <Feather name="arrow-up-right" size={19} color={ink} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}
