import {
  useWindowDimensions,
  FlatList,
  Image,
  ImageBackground,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native'
import { Check, ChevronRight, Star, Flag, Zap, MapPin } from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useLocalSearchParams, router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRoute } from '@/src/inside/useRoute'
import { nextStop } from '@/src/inside/journey'
import { ApiError } from '@/src/services/api'
import { getArcCommunity } from '@/src/services/community'
import { getProvincePartners, type PartnerSummary } from '@/src/services/partners'
import { CommunityGrid } from '@/src/components/CommunityStrip'
import { spacing, typography, AppColors } from '@/src/theme'
import { useTheme } from '@/src/hooks/useTheme'
import { useState } from 'react'
import {
  Action,
  CoverPhoto,
  Message,
  Round,
  goBack,
  font,
  ink,
  lime,
  muted,
  s,
  useStatus,
} from '@/src/inside/ui'
import { useSaved } from '@/src/inside/useSaved'

const WORLD_LABELS: Record<string, string> = {
  TASTE: 'Taste',
  WILD: 'Wild',
  MOVE: 'Move',
  ROOTS: 'Roots',
  RESTORE: 'Restore',
}

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    sectionTitle: { ...s.h3 },
    // Creator attribution
    creatorCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.md,
      marginHorizontal: spacing.lg,
      marginBottom: spacing.md,
      padding: spacing.md,
      backgroundColor: colors.surfaceWhite,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: 'rgba(0,0,0,0.07)',
    },
    creatorAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
    },
    creatorAvatarFallback: {
      backgroundColor: '#E8832A22',
      alignItems: 'center',
      justifyContent: 'center',
    },
    creatorAvatarInitial: {
      ...typography.h3,
      color: '#E8832A',
    },
    creatorBy: {
      ...typography.label,
      color: colors.textTertiary,
      textTransform: 'uppercase',
      fontSize: 10,
    },
    creatorName: {
      ...typography.body,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    creatorBio: {
      ...typography.caption,
      color: colors.textSecondary,
      marginTop: 2,
    },
    creatorHandle: {
      ...typography.caption,
      color: '#1d7dc8',
      marginTop: 2,
    },
  })

const CATEGORY_COLOR: Record<string, string> = {
  FOOD: '#B85C1A',
  STAY: '#1A5F8A',
  EXPERIENCE: '#614A9E',
}
// FOOD — compact horizontal row, menu-list feel
function FoodRow({ partner }: { partner: PartnerSummary }) {
  const { colors } = useTheme()
  const hasPhoto = partner.photos.length > 0
  return (
    <Pressable
      onPress={() => router.push(`/partner/${partner.id}`)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        backgroundColor: colors.surfaceWhite,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.sm,
        paddingRight: spacing.md,
      }}
    >
      {/* Photo or emoji */}
      {hasPhoto ? (
        <Image
          source={{ uri: partner.photos[0] }}
          style={{ width: 56, height: 56, borderRadius: 10 }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 10,
            backgroundColor: CATEGORY_COLOR.FOOD + '18',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 24 }}>🍛</Text>
        </View>
      )}
      {/* Info */}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textPrimary }} numberOfLines={1}>
          {partner.name}
        </Text>
        <Text style={{ fontSize: 12, color: colors.textSecondary }} numberOfLines={1}>
          {partner.tagline}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 2 }}>
          {partner.avgRating !== null && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Star size={10} color="#C9920A" fill="#C9920A" />
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>{partner.avgRating}</Text>
            </View>
          )}
          {partner.priceMin && (
            <Text style={{ fontSize: 11, color: colors.textTertiary }}>
              USD {partner.priceMin}
              {partner.priceMax ? `–${partner.priceMax}` : '+'}
            </Text>
          )}
        </View>
      </View>
      <ChevronRight size={16} color={colors.textTertiary} />
    </Pressable>
  )
}

// STAY — photo-dominant card with gradient overlay
function StayCard({ partner }: { partner: PartnerSummary }) {
  const { colors } = useTheme()
  const hasPhoto = partner.photos.length > 0
  return (
    <Pressable
      onPress={() => router.push(`/partner/${partner.id}`)}
      style={{ width: 200, height: 160, borderRadius: 16, overflow: 'hidden' }}
    >
      {hasPhoto ? (
        <ImageBackground source={{ uri: partner.photos[0] }} style={{ flex: 1 }} resizeMode="cover">
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.72)']}
            style={{ flex: 1, justifyContent: 'flex-end', padding: spacing.sm }}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: 'white' }} numberOfLines={2}>
              {partner.name}
            </Text>
            {partner.priceMin && (
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
                From USD {partner.priceMin}
              </Text>
            )}
          </LinearGradient>
        </ImageBackground>
      ) : (
        <LinearGradient
          colors={[CATEGORY_COLOR.STAY + 'CC', CATEGORY_COLOR.STAY + '99']}
          style={{ flex: 1, justifyContent: 'space-between', padding: spacing.md }}
        >
          <Text style={{ fontSize: 32 }}>🏨</Text>
          <View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: 'white' }} numberOfLines={2}>
              {partner.name}
            </Text>
            {partner.priceMin && (
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
                From USD {partner.priceMin}
              </Text>
            )}
          </View>
        </LinearGradient>
      )}
    </Pressable>
  )
}

// EXPERIENCE — wide banner with bold left accent stripe
function ExperienceCard({ partner }: { partner: PartnerSummary }) {
  const { colors } = useTheme()
  const accentColor = CATEGORY_COLOR.EXPERIENCE
  const hasPhoto = partner.photos.length > 0
  return (
    <Pressable
      onPress={() => router.push(`/partner/${partner.id}`)}
      style={{
        width: 260,
        flexDirection: 'row',
        backgroundColor: colors.surfaceWhite,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
      }}
    >
      {/* Left accent stripe */}
      <View style={{ width: 4, backgroundColor: accentColor }} />
      {/* Photo or emoji */}
      {hasPhoto ? (
        <Image
          source={{ uri: partner.photos[0] }}
          style={{ width: 72, height: 88 }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{
            width: 72,
            height: 88,
            backgroundColor: accentColor + '15',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 28 }}>🎭</Text>
        </View>
      )}
      {/* Text */}
      <View style={{ flex: 1, padding: spacing.sm, justifyContent: 'center', gap: 3 }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }} numberOfLines={2}>
          {partner.name}
        </Text>
        <Text style={{ fontSize: 11, color: colors.textSecondary }} numberOfLines={1}>
          {partner.tagline}
        </Text>
        {partner.priceMin && (
          <Text style={{ fontSize: 11, color: accentColor, fontWeight: '600', marginTop: 2 }}>
            USD {partner.priceMin}
            {partner.priceMax ? `–${partner.priceMax}` : '+'}
          </Text>
        )}
      </View>
    </Pressable>
  )
}

export default function ArcDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { top, bottom } = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const saved = useSaved()
  const [expanded, setExpanded] = useState(false)
  useStatus(true)
  const { colors } = useTheme()
  const styles = makeStyles(colors)
  const queryClient = useQueryClient()

  const {
    data: arc,
    isLoading,
    error,
    refetch: refetchArc,
    isFetching,
    progress,
    progressLoading,
    progressError,
    retryProgress,
    enrollment,
    isLoggedIn,
  } = useRoute(id)

  const onRefresh = () => {
    refetchArc()
    if (isLoggedIn) {
      queryClient.invalidateQueries({ queryKey: ['arc-progress', id] })
      queryClient.invalidateQueries({ queryKey: ['arc-community', id] })
    }
  }

  const communityQueryKey = ['arc-community', id]
  const { data: community = [] } = useQuery({
    queryKey: communityQueryKey,
    queryFn: () => getArcCommunity(id!),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  })

  const { data: provincePartners = {} } = useQuery({
    queryKey: ['province-partners', arc?.province],
    queryFn: () => getProvincePartners(arc!.province),
    enabled: !!arc?.province,
    staleTime: 10 * 60 * 1000,
  })
  // Show FOOD, STAY, EXPERIENCE — most relevant for arc planning
  const PLAN_CATEGORIES: { key: string; label: string }[] = [
    { key: 'FOOD', label: 'Food & Drink' },
    { key: 'STAY', label: 'Where to Stay' },
    { key: 'EXPERIENCE', label: 'Experiences' },
  ]
  const planSections = PLAN_CATEGORIES.map((c) => ({
    ...c,
    partners: provincePartners[c.key] ?? [],
  })).filter((s) => s.partners.length > 0)

  if (isLoading || !arc || error)
    return (
      <Message
        title={isLoading ? 'Loading route…' : 'Could not load this route'}
        busy={isLoading}
        back={goBack}
        retry={isLoading ? undefined : () => refetchArc()}
      />
    )
  const completedIds = new Set(isLoggedIn ? progress?.completedChapterIds : [])
  const next = arc.chapters.find((ch) => !completedIds.has(ch.id))
  const expired = progressError instanceof ApiError && progressError.status === 401
  const savedHere = saved.ids.includes(arc.id)
  const complete = isLoggedIn && !!progress?.isComplete
  const openStop = (chapterId: string) => router.push(`/arc/${arc.id}/chapter/${chapterId}`)
  const start = () => {
    if (complete) return router.push(`/arc/${arc.id}/captures`)
    if (!isLoggedIn || expired)
      return router.push({ pathname: '/(auth)/login', params: { arcId: arc.id } })
    if (progressError) return retryProgress()
    if (!progress)
      return enrollment.mutate(undefined, {
        onSuccess: (current) => {
          if (current.isComplete) return router.push(`/arc/${arc.id}/captures`)
          const first = nextStop(arc.chapters, current.completedChapterIds)
          if (first) openStop(first.id)
        },
      })
    if (next) openStop(next.id)
  }
  const total = arc.chapters.reduce((sum, c) => sum + c.coinReward, 0)
  const [title, subtitle] = arc.title.split(/: (.+)/)
  const label = expired
    ? 'Sign in again'
    : progressError
      ? 'Retry loading progress'
      : complete
        ? 'View captures'
        : !next
          ? 'No stops available'
          : !isLoggedIn
            ? 'Sign in to start'
            : progress
              ? 'Resume quest'
              : 'Start quest'
  return (
    <View style={[s.fill, s.white]}>
      <ScrollView
        style={s.fill}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isFetching && !isLoading} onRefresh={onRefresh} tintColor={lime} />
        }
      >
        <View style={{ minHeight: Math.max(315, height * 0.455), backgroundColor: ink }}>
          <CoverPhoto arc={arc} />
          <LinearGradient
            colors={['#00171866', 'transparent', '#03141225', '#020605e6']}
            locations={[0, 0.28, 0.51, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[s.split, { marginHorizontal: 21, paddingTop: top + 8 }]}>
            <Round icon="arrow-left" label="Back" light onPress={goBack} />
            <Round
              icon="heart"
              light
              label={savedHere ? 'Remove from saved' : 'Save route'}
              active={savedHere}
              onPress={() => saved.toggle(arc.id)}
            />
          </View>
          <View style={{ marginTop: 'auto', paddingTop: 55, paddingHorizontal: 24, paddingBottom: 56 }}>
            <View style={s.row}>
              <MapPin size={15} color={lime} />
              <Text style={[s.kicker, s.light]}>
                {arc.district || arc.province.replace(/_/g, ' ')} ·{' '}
                {WORLD_LABELS[arc.worldType] || arc.worldType}
              </Text>
            </View>
            <Text
              style={[
                s.title,
                s.light,
                {
                  fontSize: title.length > 19 ? 39 : 49,
                  lineHeight: title.length > 19 ? 44 : 55,
                  letterSpacing: -2.5,
                  marginTop: 7,
                },
              ]}
            >
              {title}
              <Text style={s.lime}>.</Text>
            </Text>
            {!!subtitle && <Text style={[s.h3, s.light, { marginTop: 4 }]}>{subtitle}</Text>}
          </View>
        </View>
        <View
          style={[
            s.white,
            {
              marginTop: -31,
              borderTopLeftRadius: 32,
              borderTopRightRadius: 32,
              paddingHorizontal: 24,
              paddingTop: 22,
            },
          ]}
        >
          <View style={[s.split, { marginBottom: 15 }]}>
            <Text style={[s.h2, { fontSize: 27 }]}>Your route</Text>
            <View
              style={[
                s.row,
                {
                  paddingHorizontal: 13,
                  minHeight: 33,
                  backgroundColor: lime,
                  borderRadius: 20,
                  gap: 5,
                },
              ]}
            >
              <Zap size={15} color={ink} fill={ink} />
              <Text style={s.label}>{total} coins</Text>
            </View>
          </View>
          <View style={[s.row, s.divider, { paddingBottom: 16 }]}>
            <Flag size={15} color={muted} />
            <Text style={s.meta}>
              {arc.chapters.length} {arc.chapters.length === 1 ? 'stop' : 'stops'}
            </Text>
            {!!arc.narratorName && (
              <Text style={[s.meta, s.fill]}> · Narrated by {arc.narratorName}</Text>
            )}
          </View>
          <View style={{ paddingVertical: 9 }}>
            {arc.chapters.map((chapter, i) => {
              const done = completedIds.has(chapter.id)
              return (
                <Pressable
                  key={chapter.id}
                  accessibilityRole="button"
                  style={({ pressed }) => [s.row, { gap: 15, minHeight: 72 }, pressed && s.press]}
                  onPress={() => openStop(chapter.id)}
                >
                  <View style={[s.center, { width: 31, alignSelf: 'stretch' }]}>
                    {i > 0 && <View style={routeStyles.line} />}
                    {i < arc.chapters.length - 1 && <View style={[routeStyles.line, { top: '50%' }]} />}
                    <View
                      style={[routeStyles.marker, done && { backgroundColor: lime, borderColor: lime }]}
                    >
                      {done ? (
                        <Check size={16} color={ink} />
                      ) : (
                        <Text style={[s.label, { fontFamily: font.heavy }]}>{i + 1}</Text>
                      )}
                    </View>
                  </View>
                  <View style={[s.fill, { paddingVertical: 10, gap: 4 }]}>
                    <Text style={[s.h3, { fontSize: 17 }]}>{chapter.title}</Text>
                    <Text style={s.meta}>
                      {chapter.coinReward} coins · {done ? 'Captured' : 'Photo check-in'}
                    </Text>
                  </View>
                  <ChevronRight size={19} color="#858D8B" />
                </Pressable>
              )
            })}
          </View>
          {!!arc.introText && (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              style={[
                s.split,
                { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#D6DBD7', minHeight: 52 },
              ]}
              onPress={() => setExpanded(!expanded)}
            >
              <Text style={s.label}>About this route</Text>
              <ChevronRight
                color={muted}
                size={18}
                style={{ transform: [{ rotate: expanded ? '270deg' : '90deg' }] }}
              />
            </Pressable>
          )}
          {expanded && <Text style={[s.body, { marginBottom: 20 }]}>{arc.introText}</Text>}
        </View>
        {/* Creator attribution */}
        {arc.creator && (
          <View style={styles.creatorCard}>
            {arc.creator.photo ? (
              <Image source={{ uri: arc.creator.photo }} style={styles.creatorAvatar} />
            ) : (
              <View style={[styles.creatorAvatar, styles.creatorAvatarFallback]}>
                <Text style={styles.creatorAvatarInitial}>
                  {arc.creator.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.creatorBy}>Arc by</Text>
              <Text style={styles.creatorName}>{arc.creator.name}</Text>
              {arc.creator.bio ? (
                <Text style={styles.creatorBio} numberOfLines={2}>
                  {arc.creator.bio}
                </Text>
              ) : null}
              {arc.creator.instagram ? (
                <Text style={styles.creatorHandle}>@{arc.creator.instagram}</Text>
              ) : null}
            </View>
          </View>
        )}

        {/* Community grid */}
        {community.length > 0 && (
          <View style={{ paddingTop: spacing.lg }}>
            <CommunityGrid captures={community} queryKey={communityQueryKey} />
          </View>
        )}

        {/* Along this arc — plan your visit */}
        {planSections.length > 0 && (
          <View style={{ paddingBottom: spacing.lg }}>
            <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
              <Text style={styles.sectionTitle}>Plan your visit</Text>
            </View>
            {/* Philosophy framing */}
            <View
              style={{
                paddingHorizontal: spacing.lg,
                paddingBottom: spacing.md,
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: spacing.sm,
              }}
            >
              <Text style={{ fontSize: 14 }}>🏠</Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 18, flex: 1 }}>
                We recommend family-run and independently owned places first — your visit makes a real
                difference to them.
              </Text>
            </View>
            {planSections.map((section) => (
              <View key={section.key} style={{ marginBottom: spacing.lg }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    letterSpacing: 0.5,
                    paddingHorizontal: spacing.lg,
                    paddingBottom: spacing.sm,
                    color: CATEGORY_COLOR[section.key] ?? colors.textSecondary,
                    textTransform: 'uppercase',
                  }}
                >
                  {section.label}
                </Text>

                {section.key === 'FOOD' ? (
                  // Vertical compact rows — menu-list feel
                  <View style={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
                    {section.partners.slice(0, 5).map((p) => (
                      <FoodRow key={p.id} partner={p} />
                    ))}
                  </View>
                ) : section.key === 'STAY' ? (
                  // Horizontal photo-dominant cards
                  <FlatList
                    horizontal
                    data={section.partners.slice(0, 6)}
                    keyExtractor={(p) => p.id}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
                    renderItem={({ item }) => <StayCard partner={item} />}
                  />
                ) : (
                  // EXPERIENCE — horizontal wide banner cards
                  <FlatList
                    horizontal
                    data={section.partners.slice(0, 6)}
                    keyExtractor={(p) => p.id}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
                    renderItem={({ item }) => <ExperienceCard partner={item} />}
                  />
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <View
        style={{
          paddingHorizontal: 24,
          paddingTop: 12,
          paddingBottom: Math.max(14, bottom),
          borderTopWidth: StyleSheet.hairlineWidth,
          borderColor: '#E7EAE8',
        }}
      >
        <Action
          dark
          label={label}
          onPress={start}
          busy={progressLoading}
          disabled={!complete && !next}
        />
      </View>
    </View>
  )
}
const routeStyles = StyleSheet.create({
  line: {
    position: 'absolute',
    height: '50%',
    top: 0,
    borderLeftWidth: 1,
    borderColor: '#D0D8D4',
    borderStyle: 'dashed',
  },
  marker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#D8DDDB',
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
