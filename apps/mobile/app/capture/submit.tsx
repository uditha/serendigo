import { useEffect, useRef, useState } from 'react'
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native'
import { Stack, router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { useQueryClient } from '@tanstack/react-query'
import * as Location from 'expo-location'
import * as Haptics from 'expo-haptics'
import { useNetworkStatus } from '@/src/hooks/useNetworkStatus'
import { submitCapture, type CaptureResult } from '@/src/services/captures'
import { useAuthStore } from '@/src/stores/authStore'
import { Action, goBack, ink, lime, Message, muted, paper, Round, s, useStatus } from '@/src/inside/ui'
import { usePhoto, type Photo } from '@/src/inside/photo'
import { useRoute } from '@/src/inside/useRoute'
import { Receipt } from '@/src/inside/Receipt'

export default function SubmitScreen() {
  const [photo] = useState(() => usePhoto.getState().draft)
  const userId = useAuthStore((state) => state.user?.id)
  useEffect(() => {
    if (usePhoto.getState().draft === photo) usePhoto.getState().setDraft()
  }, [photo])
  if (!photo || photo.userId !== userId)
    return <Message title="Take a photo at a stop to review it here." back={goBack} />
  return <Review photo={photo} />
}

function Review({ photo }: { photo: Photo }) {
  const { chapterId, arcId, uri } = photo
  const { top, bottom } = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const client = useQueryClient()
  const { offline } = useNetworkStatus()
  const { data: arc, progress } = useRoute(arcId)
  const chapter = arc?.chapters.find((c) => c.id === chapterId)
  const [note, setNote] = useState('')
  const [shared, setShared] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'locating' | 'sending'>('idle')
  const [result, setResult] = useState<CaptureResult>()
  const [coords, setCoords] = useState<{ lat: number; lng: number }>()
  const [error, setError] = useState('')
  const [settings, setSettings] = useState(false)
  const inFlight = useRef(false)
  const busy = phase !== 'idle'
  useStatus(!result)
  const retake = () => router.replace({ pathname: '/capture/[chapterId]', params: { arcId, chapterId } })
  const leave = () => router.dismissTo(`/arc/${arcId}/chapter/${chapterId}`)
  async function send() {
    if (inFlight.current || offline || result) return
    inFlight.current = true
    setError('')
    setSettings(false)
    setPhase('locating')
    let locating = true
    try {
      const permission = await Location.requestForegroundPermissionsAsync()
      if (!permission.granted) {
        setSettings(!permission.canAskAgain)
        setError('Allow location access so we can verify this stop.')
        return
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
      const location = { lat: position.coords.latitude, lng: position.coords.longitude }
      if (useAuthStore.getState().user?.id !== photo.userId) return
      setCoords(location)
      setPhase('sending')
      locating = false
      const data = await submitCapture({
        chapterId,
        photoUri: uri,
        ...location,
        note: note.trim() || undefined,
        isPublic: shared,
      })
      setResult(data)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
      void useAuthStore.getState().refreshUser()
      for (const key of [
        'story',
        'arc-progress',
        'arc-captures',
        'passport',
        'badges',
        'arcs',
        'leaderboard',
        'discover',
        'arc-community',
        'chapter-community',
      ]) {
        void client.invalidateQueries({ queryKey: [key] })
      }
    } catch (err) {
      setError(
        locating
          ? 'Couldn’t find your location. Check location services and try again.'
          : err instanceof Error
            ? err.message
            : 'Could not save this photo. Try again.',
      )
    } finally {
      inFlight.current = false
      setPhase('idle')
    }
  }
  if (result)
    return (
      <Receipt
        result={result}
        photo={photo}
        coords={coords}
        arc={arc}
        completed={progress?.completedChapterIds ?? []}
        note={note.trim()}
        shared={shared}
      />
    )
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[s.ink, s.fill]}
    >
      <Stack.Screen options={{ gestureEnabled: !busy }} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ height: Math.max(275, height * 0.47) }}>
          <Image source={{ uri }} style={{ width: '100%', height: '100%' }} />
          {!busy && (
            <View style={[s.split, { position: 'absolute', top: top + 8, left: 20, right: 20 }]}>
              <Round icon="x" label="Discard and close" light onPress={leave} />
              <Pressable
                accessibilityRole="button"
                onPress={retake}
                style={[s.pill, { backgroundColor: '#071918A6' }]}
              >
                <Feather name="camera" size={17} color="white" />
                <Text style={[s.light, s.label]}>Retake</Text>
              </Pressable>
            </View>
          )}
        </View>
        <View
          style={[
            s.white,
            s.stack,
            {
              padding: 23,
              paddingBottom: Math.max(bottom, 20),
              flexGrow: 1,
              marginTop: -30,
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
            },
          ]}
        >
          {chapter && (
            <Text style={s.kicker}>
              Stop {String(chapter.order).padStart(2, '0')} · {chapter.title}
            </Text>
          )}
          <Text style={s.h2}>Review photo</Text>
          <TextInput
            accessibilityLabel="Journal note"
            multiline
            maxLength={200}
            value={note}
            onChangeText={setNote}
            editable={!busy}
            placeholder="What do you want to remember?"
            placeholderTextColor={muted}
            style={[
              s.body,
              {
                backgroundColor: paper,
                padding: 15,
                paddingTop: 14,
                borderRadius: 16,
                textAlignVertical: 'top',
                minHeight: 85,
              },
            ]}
          />
          <View style={s.split}>
            <Feather name={shared ? 'globe' : 'lock'} color={ink} size={19} />
            <View style={[s.fill, { gap: 2 }]}>
              <Text style={s.label}>Share with Community</Text>
              <Text style={s.meta}>
                {shared ? 'Your photo and note will be public.' : 'Only in your journal.'}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Share photo and note with Community"
              value={shared}
              onValueChange={setShared}
              disabled={busy}
              trackColor={{ true: ink, false: '#DDE1DD' }}
              thumbColor={shared ? lime : '#fff'}
            />
          </View>
          <View style={[s.row, s.divider, { paddingBottom: 15 }]}>
            <Feather name="map-pin" color={muted} size={16} />
            <Text style={[s.meta, s.fill]}>
              {chapter
                ? 'Check-in uses your location to verify you’re within ' +
                  chapter.radiusMeters +
                  ' m of this stop.'
                : 'Check-in uses your location to verify this stop.'}
            </Text>
          </View>
          {(!!error || offline) && (
            <Text accessibilityRole="alert" style={[s.label, { color: '#A53C24' }]}>
              {offline ? 'Reconnect to check in. Your photo is still here.' : error}
            </Text>
          )}
          {settings && (
            <Pressable
              accessibilityRole="button"
              style={[s.center, { minHeight: 44 }]}
              onPress={() => Linking.openSettings()}
            >
              <Text style={s.label}>Open settings</Text>
            </Pressable>
          )}
          <View style={{ marginTop: 'auto' }}>
            <Action
              dark
              busy={busy}
              disabled={offline}
              onPress={send}
              label={
                phase === 'locating'
                  ? 'Checking location…'
                  : phase === 'sending'
                    ? 'Saving photo…'
                    : shared
                      ? 'Check in and share'
                      : 'Check in privately'
              }
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
