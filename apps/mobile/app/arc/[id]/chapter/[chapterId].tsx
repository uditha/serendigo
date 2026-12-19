import { useState } from 'react'
import { Alert, Linking, Platform, ScrollView, Text, View, useWindowDimensions } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useLocalSearchParams, router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useQuery } from '@tanstack/react-query'
import { getChapterCommunity } from '@/src/services/community'
import { getChapterPartners } from '@/src/services/partners'
import { CommunityStrip } from '@/src/components/CommunityStrip'
import { PartnerCard } from '@/src/components/PartnerCard'
import { spacing } from '@/src/theme'
import { Action, CoverPhoto, Message, Round, Shade, lime, s, useStatus } from '@/src/inside/ui'
import { ApiError } from '@/src/services/api'
import { useRoute } from '@/src/inside/useRoute'

export default function ChapterDetailScreen() {
  const { id, chapterId } = useLocalSearchParams<{ id: string; chapterId: string }>()
  const { top, bottom } = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const [info, setInfo] = useState(false)
  useStatus(!info)
  const {
    data: arc,
    isLoading,
    progress,
    progressLoading,
    progressError,
    retryProgress,
    enrollment,
    isLoggedIn,
    refetch,
  } = useRoute(id)
  const chapter = arc?.chapters.find((c) => c.id === chapterId)
  const back = () => (router.canGoBack() ? router.back() : router.replace(`/arc/${id}`))
  const communityQueryKey = ['chapter-community', chapterId]
  const { data: community = [] } = useQuery({
    queryKey: communityQueryKey,
    queryFn: () => getChapterCommunity(chapterId!),
    enabled: !!chapterId,
    staleTime: 2 * 60 * 1000,
  })

  // Partners nearby this chapter — only fetched once we have the chapter coords
  const { data: chapterPartners } = useQuery({
    queryKey: ['chapter-partners', chapterId],
    queryFn: () => getChapterPartners(chapterId!, chapter!.lat, chapter!.lng),
    enabled: !!chapter,
    staleTime: 5 * 60 * 1000,
  })
  const allPartners = [...(chapterPartners?.featured ?? []), ...(chapterPartners?.nearby ?? [])]

  const openMaps = () => {
    if (!chapter) return
    const coords = `${chapter.lat},${chapter.lng}`
    const url =
      Platform.OS === 'ios' ? `maps://?q=${coords}&ll=${coords}` : `https://maps.google.com/?q=${coords}`
    Linking.openURL(url).catch(() => Alert.alert('Could not open Maps', coords))
  }

  if (isLoading || !arc || !chapter)
    return (
      <Message
        title={isLoading ? 'Loading stop…' : 'Could not find this stop'}
        back={back}
        retry={isLoading ? undefined : () => refetch()}
        busy={isLoading}
      />
    )
  const captured = progress?.completedChapterIds?.includes(chapter.id)
  const details = chapter.beforeYouGo
  const position = arc.chapters.indexOf(chapter) + 1
  const stopLabel =
    'Stop ' + String(position).padStart(2, '0') + ' / ' + String(arc.chapters.length).padStart(2, '0')
  const expired = progressError instanceof ApiError && progressError.status === 401
  const start = () => {
    if (!isLoggedIn || expired)
      return router.push({ pathname: '/(auth)/login', params: { arcId: id, chapterId } })
    if (progressError) return retryProgress()
    if (!progress) return enrollment.mutate()
    if (captured) return router.push(`/arc/${id}/captures`)
    router.push({
      pathname: '/capture/[chapterId]',
      params: { chapterId, arcId: id, stopName: chapter.title },
    })
  }
  if (info)
    return (
      <View style={[s.fill, s.white]}>
        <View style={[s.split, { paddingTop: top + 5, paddingHorizontal: 22, paddingBottom: 12 }]}>
          <Text style={s.kicker}>{stopLabel}</Text>
          <Round light icon="x" label="Close guide" onPress={() => setInfo(false)} />
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: bottom + 24 }}>
          <View style={[s.pad, s.stack]}>
            <Text style={s.h2}>{chapter.title}</Text>
            <Text style={s.kicker}>
              {chapter.xpCategory} XP · {chapter.coinReward} coins
            </Text>
            {!!chapter.loreText && <Text style={s.body}>{chapter.loreText}</Text>}
            <Text style={s.h3}>Before you go</Text>
            {[
              ['Best time', details?.bestTime],
              ['Dress code', details?.dresscode],
              ['Entry fee', details?.entryFee],
              ['Etiquette', details?.etiquette],
              ['Coordinates', chapter.lat.toFixed(4) + ', ' + chapter.lng.toFixed(4)],
              ['Check-in radius', chapter.radiusMeters + ' m'],
            ].map(([label, value]) =>
              value ? (
                <View
                  style={[s.split, s.divider, { paddingBottom: 12, alignItems: 'flex-start' }]}
                  key={label}
                >
                  <Text style={[s.label, { width: 110, lineHeight: 22 }]}>{label}</Text>
                  <Text style={[s.body, s.fill, { fontSize: 15, lineHeight: 22 }]}>{value}</Text>
                </View>
              ) : null,
            )}
            <Action dark label="Open in Maps" icon="navigation" onPress={openMaps} />
          </View>
          {/* Community photos */}
          <CommunityStrip captures={community} queryKey={communityQueryKey} title="Others who visited" />

          {/* Places nearby */}
          {allPartners.length > 0 && (
            <View style={{ paddingBottom: spacing.lg, gap: spacing.sm }}>
              <Text style={[s.h3, { paddingHorizontal: spacing.lg }]}>Places nearby</Text>
              <View style={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
                {allPartners.map((p) => (
                  <PartnerCard key={p.id} partner={p} showDistance />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    )
  const size = Math.min(64, width * (chapter.title.length > 19 ? 0.122 : 0.148))
  return (
    <View style={[s.fill, s.ink]}>
      <CoverPhoto arc={{ ...arc, coverImage: chapter.coverImage || arc.coverImage }} />
      <Shade />
      <View style={{ paddingTop: top + 8, paddingHorizontal: 22, gap: 18 }}>
        <View style={s.split}>
          <Round label="Back to route" icon="arrow-left" onPress={back} />
          <Text numberOfLines={2} style={[s.fill, s.label, s.light, { textAlign: 'center' }]}>
            {arc.title}
          </Text>
          <Round label="Open in Maps" icon="map" onPress={openMaps} />
        </View>
        <View style={[s.row, { gap: 4 }]}>
          {arc.chapters.map((c) => (
            <View
              key={c.id}
              style={{
                flex: 1,
                height: 4,
                borderRadius: 2,
                backgroundColor:
                  c.id === chapter.id || progress?.completedChapterIds?.includes(c.id)
                    ? lime
                    : '#ffffff66',
              }}
            />
          ))}
        </View>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          s.pad,
          { flexGrow: 1, justifyContent: 'flex-end', gap: 14, paddingBottom: 25 },
        ]}
      >
        <View style={s.row}>
          <Text style={[s.kicker, s.light]}>{stopLabel} · </Text>
          <Feather name="zap" color={lime} size={16} />
          <Text style={[s.label, s.lime]}>{chapter.coinReward} coins</Text>
        </View>
        <Text
          style={[s.hero, { fontSize: size, lineHeight: size * 1.09, letterSpacing: -size * 0.056 }]}
        >
          {chapter.title}
          <Text style={s.lime}>.</Text>
        </Text>
        <Text style={[s.body, s.light]}>
          {captured
            ? 'You’ve captured this stop. Revisit the photo in your journal.'
            : 'Take a photo within ' + chapter.radiusMeters + ' m of this stop to check in.'}
        </Text>
        {!!details?.bestTime && (
          <View style={s.row}>
            <Feather name="clock" size={16} color="white" />
            <Text style={[s.meta, s.fill, s.light]}>{details.bestTime}</Text>
          </View>
        )}
      </ScrollView>
      <View style={[s.split, { paddingBottom: Math.max(16, bottom), paddingHorizontal: 24 }]}>
        <View style={s.fill}>
          <Action
            label={
              expired
                ? 'Sign in again'
                : progressError
                  ? 'Retry loading progress'
                  : !isLoggedIn
                    ? 'Sign in to capture'
                    : !progress
                      ? 'Start quest here'
                      : captured
                        ? 'View captures'
                        : 'Take photo'
            }
            icon={captured ? 'book' : progress ? 'camera' : 'arrow-right'}
            busy={progressLoading}
            onPress={start}
          />
        </View>
        <Round large label="Stop guide" icon="info" onPress={() => setInfo(true)} />
      </View>
    </View>
  )
}
