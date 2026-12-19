import { useRef, useState } from 'react'
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera'
import { useIsFocused } from '@react-navigation/native'
import { useLocalSearchParams, router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { Action, goBack, ink, lime, Message, Round, s, useStatus } from '@/src/inside/ui'
import { useAuthStore } from '@/src/stores/authStore'
import { usePhoto } from '@/src/inside/photo'
import { selection } from '@/src/inside/journey'

export default function CameraScreen() {
  useStatus(true)
  const { arcId, chapterId } = selection(useLocalSearchParams())
  const { top, bottom } = useSafeAreaInsets()
  const user = useAuthStore((state) => state.user)
  const setDraft = usePhoto((state) => state.setDraft)
  const focused = useIsFocused()
  const [permission, request] = useCameraPermissions()
  const camera = useRef<CameraView>(null)
  const [facing, setFacing] = useState<CameraType>('back')
  const [grid, setGrid] = useState(false)
  const [taking, setTaking] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  if (!user || !arcId || !chapterId)
    return <Message title="Start from a signed-in route to check in." back={goBack} />
  if (!permission) return <Message title="Opening camera…" busy back={goBack} />
  if (!permission.granted)
    return (
      <View style={[s.ink, s.fill, s.pad, { paddingTop: top + 12, paddingBottom: bottom + 24 }]}>
        <Round icon="x" label="Close camera" onPress={goBack} />
        <View style={[s.fill, s.stack, { justifyContent: 'center' }]}>
          <Feather name="camera" size={48} color={lime} />
          <Text style={[s.title, s.light]}>
            One photo to check in<Text style={s.lime}>.</Text>
          </Text>
          <Text style={[s.body, s.light]}>
            Use your camera to capture this stop. You’ll review the photo and choose who can see it
            before sending.
          </Text>
        </View>
        <Action
          label={permission.canAskAgain ? 'Allow camera' : 'Open settings'}
          onPress={() => (permission.canAskAgain ? request() : Linking.openSettings())}
        />
      </View>
    )
  async function shoot() {
    if (!camera.current || !ready || taking || !user || !arcId || !chapterId) return
    setTaking(true)
    setError('')
    try {
      const shot = await camera.current.takePictureAsync({ quality: 0.88 })
      if (!camera.current) return
      if (!shot?.uri) throw Error('No photo')
      setDraft({ uri: shot.uri, chapterId, arcId, userId: user.id, capturedAt: Date.now() })
      router.replace('/capture/submit')
    } catch {
      setError('Couldn’t take a photo. Try again.')
    } finally {
      setTaking(false)
    }
  }
  return (
    <View style={[s.ink, s.fill, { paddingTop: top + 9, paddingBottom: Math.max(14, bottom) }]}>
      <View style={[s.split, { paddingHorizontal: 22, paddingBottom: 18 }]}>
        <Round icon="x" label="Close camera" onPress={goBack} />
        <Text style={[s.light, s.label]}>Photo check-in</Text>
        <Round
          icon="grid"
          active={grid}
          label={grid ? 'Hide grid' : 'Show grid'}
          onPress={() => setGrid(!grid)}
        />
      </View>
      <View
        style={[s.fill, s.center, { borderRadius: 25, overflow: 'hidden', backgroundColor: '#191C1B' }]}
      >
        {focused && (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing={facing}
            ref={camera}
            onCameraReady={() => setReady(true)}
            onMountError={() => setError('Camera unavailable. Try another camera or device.')}
          />
        )}
        {grid && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {(['33%', '66%'] as const).map((pos) => (
              <View key={pos} style={StyleSheet.absoluteFill}>
                <View
                  style={{
                    position: 'absolute',
                    left: pos,
                    height: '100%',
                    width: 1,
                    backgroundColor: '#FFFFFF60',
                  }}
                />
                <View
                  style={{
                    position: 'absolute',
                    top: pos,
                    width: '100%',
                    height: 1,
                    backgroundColor: '#FFFFFF60',
                  }}
                />
              </View>
            ))}
          </View>
        )}
        {!ready && !error && <ActivityIndicator color={lime} />}
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={[s.label, s.light, { backgroundColor: ink, padding: 15, borderRadius: 16 }]}
          >
            {error}
          </Text>
        )}
      </View>
      <View style={[s.split, { paddingHorizontal: 27, paddingVertical: 18 }]}>
        <View style={{ width: 45 }} />
        <Pressable
          accessibilityLabel="Take photo"
          accessibilityRole="button"
          disabled={!ready || taking}
          onPress={shoot}
          style={({ pressed }) => [
            s.center,
            { width: 82, height: 82, borderWidth: 3, borderColor: lime, borderRadius: 41 },
            (pressed || !ready) && s.press,
          ]}
        >
          {taking ? (
            <ActivityIndicator color={lime} />
          ) : (
            <View style={{ width: 66, height: 66, backgroundColor: 'white', borderRadius: 33 }} />
          )}
        </Pressable>
        <Round
          icon="refresh-cw"
          label="Switch camera"
          onPress={() => {
            if (!taking) {
              setReady(false)
              setError('')
              setFacing(facing === 'back' ? 'front' : 'back')
            }
          }}
        />
      </View>
      <View style={[s.row, s.center]}>
        <Feather name="lock" size={13} color="#BED0C8" />
        <Text style={[s.meta, { color: '#BED0C8' }]}>Only you can see this preview</Text>
      </View>
    </View>
  )
}
