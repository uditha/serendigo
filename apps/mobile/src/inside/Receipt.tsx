import { Image, Pressable, ScrollView, Text, View } from 'react-native'
import { useState } from 'react'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { type CaptureResult } from '@/src/services/captures'
import { useFlashDeals } from '@/src/hooks/useFlashDeals'
import { WhileYoureHereSheet } from '@/src/components/WhileYoureHereSheet'
import { type ArcDetail } from './useRoute'
import { type Photo } from './photo'
import { nextStop } from './journey'
import { Action, ink, lime, Mark, paper, Round, s } from './ui'

interface ReceiptProps {
  result: CaptureResult
  photo: Photo
  arc?: ArcDetail
  completed: string[]
  note: string
  shared: boolean
  coords?: { lat: number; lng: number }
}
export function Receipt({ result, photo, arc, completed, note, shared, coords }: ReceiptProps) {
  const { top, bottom } = useSafeAreaInsets()
  const { arcId, chapterId } = photo
  const current = arc?.chapters.find((ch) => ch.id === chapterId)
  const next = !result.arcComplete && arc ? nextStop(arc.chapters, completed, chapterId) : undefined
  const { data: deals = [] } = useFlashDeals(coords)
  const active = deals.filter((d) => new Date(d.expiresAt).getTime() > Date.now())
  const [offers, setOffers] = useState(false)
  const route = () => router.dismissTo(`/arc/${arcId}`)
  const journal = () => {
    route()
    router.push(`/arc/${arcId}/captures`)
  }
  function proceed() {
    if (result.arcComplete) {
      router.dismissAll()
      router.navigate('/(tabs)/passport')
      return
    }
    route()
    if (next) router.push(`/arc/${arcId}/chapter/${next.id}`)
  }
  return (
    <View style={[s.fill, { backgroundColor: paper, paddingTop: top + 6 }]}>
      <View style={[s.split, { paddingHorizontal: 23, paddingBottom: 12 }]}>
        <Round label="Back to route" icon="x" light onPress={route} />
        <View style={s.row}>
          <View style={[s.center, { borderRadius: 10, width: 18, height: 18, backgroundColor: lime }]}>
            <Feather name="check" color={ink} size={14} />
          </View>
          <Text style={s.label}>{result.arcComplete ? 'Quest complete' : 'Stop complete'}</Text>
        </View>
        <Round label="Open journal" icon="book" light onPress={journal} />
      </View>
      <ScrollView contentContainerStyle={[s.pad, { gap: 22, paddingBottom: 24 }]}>
        <View
          style={[
            s.white,
            {
              borderRadius: 24,
              padding: 10,
              transform: [{ rotate: '-1.8deg' }],
              shadowRadius: 12,
              shadowColor: ink,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.12,
              elevation: 4,
            },
          ]}
        >
          <View style={{ aspectRatio: 1.29, overflow: 'hidden', borderRadius: 16 }}>
            <Image source={{ uri: photo.uri }} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 16, left: 16 }}>
              <Mark small />
            </View>
          </View>
          <View
            style={[
              s.center,
              {
                alignSelf: 'flex-end',
                marginTop: -46,
                marginRight: 10,
                borderRadius: 38,
                width: 74,
                height: 74,
                backgroundColor: lime,
                borderWidth: 3,
                borderColor: 'white',
              },
            ]}
          >
            <View
              style={[
                s.center,
                {
                  borderWidth: 1,
                  borderRadius: 30,
                  width: 59,
                  height: 59,
                  borderStyle: 'dashed',
                  borderColor: ink,
                },
              ]}
            >
              <Feather size={19} name="flag" color={ink} />
              <Text style={[s.kicker, { color: ink, fontSize: 9 }]}>{result.xpCategory}</Text>
            </View>
          </View>
          <View style={{ paddingHorizontal: 12, paddingBottom: 14, gap: 6 }}>
            <Text style={s.kicker}>
              {arc?.title.split(':')[0] || 'Journal'}
              {current ? '   /   Stop ' + String(current.order).padStart(2, '0') : ''}
            </Text>
            <Text style={s.h2}>{current?.title || 'Photo check-in'}</Text>
            {!!note && <Text style={s.body}>{note}</Text>}
          </View>
          <View
            style={[
              s.split,
              {
                borderStyle: 'dashed',
                borderTopWidth: 1,
                borderColor: '#C9CECA',
                paddingHorizontal: 12,
                paddingVertical: 13,
                flexWrap: 'wrap',
              },
            ]}
          >
            <Text style={s.meta}>
              {new Date(photo.capturedAt).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
              })}{' '}
              · {shared ? 'Community' : 'Private'}
            </Text>
            <Text style={s.label}>
              +{result.coinsEarned} coins · +{result.xpEarned} XP
            </Text>
          </View>
        </View>
        <Pressable onPress={journal} accessibilityRole="button" style={[s.split, { minHeight: 46 }]}>
          <Text style={s.h3}>View in Journal</Text>
          <Feather name="arrow-up-right" color={ink} size={21} />
        </Pressable>
        {result.badgesEarned?.map((badge) => (
          <View key={badge.id} style={[s.row, { gap: 14 }]}>
            <Feather name="award" size={26} color={ink} />
            <View style={s.fill}>
              <Text style={s.h3}>{badge.name}</Text>
              <Text style={s.meta}>{badge.description}</Text>
            </View>
          </View>
        ))}
        {!!result.loreText && (
          <View style={{ gap: 8 }}>
            <Text style={s.kicker}>The story behind this stop</Text>
            <Text style={s.body}>{result.loreText}</Text>
          </View>
        )}
        {active.length > 0 && <Action label="Nearby deals" icon="zap" onPress={() => setOffers(true)} />}
      </ScrollView>
      <View style={[s.pad, { gap: 12, paddingBottom: Math.max(bottom, 16) }]}>
        {!!next && (
          <View style={s.split}>
            <Text style={s.kicker}>Up next</Text>
            <Text numberOfLines={1} style={[s.label, { flexShrink: 1 }]}>
              {next.title}
            </Text>
          </View>
        )}
        <Action
          dark
          onPress={proceed}
          label={
            result.arcComplete
              ? 'View collection'
              : next
                ? 'Continue to stop ' + next.order
                : 'Back to route'
          }
        />
      </View>
      <WhileYoureHereSheet deals={active} visible={offers} onDismiss={() => setOffers(false)} />
    </View>
  )
}
