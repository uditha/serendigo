import React, { useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import {
  StatusBar,
  Image,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  StyleProp,
  ImageStyle,
} from 'react-native'
import { fonts as font } from '@/src/theme'
import { LinearGradient } from 'expo-linear-gradient'
import { Feather } from '@expo/vector-icons'
import Svg, { Path } from 'react-native-svg'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'

export function useStatus(light: boolean) {
  useFocusEffect(
    React.useCallback(() => {
      const entry = StatusBar.pushStackEntry({
        barStyle: light ? 'light-content' : 'dark-content',
        animated: true,
      })
      return () => StatusBar.popStackEntry(entry)
    }, [light]),
  )
}

export function goBack() {
  if (router.canGoBack()) router.back()
  else router.replace('/')
}

export const ink = '#0C0D0E',
  lime = '#C5FC53',
  paper = '#F1F2EE',
  muted = '#646A68'
export { font }
export type Icon = React.ComponentProps<typeof Feather>['name']
export const art = {
  surf: require('../../assets/inside/surf.webp'),
  shore: require('../../assets/inside/shore.webp'),
  palms: require('../../assets/inside/palms.webp'),
  mirissa: require('../../assets/inside/mirissa.webp'),
  barrel: require('../../assets/inside/barrel.webp'),
  galle: require('../../assets/inside/galle.webp'),
  ella: require('../../assets/inside/ella.webp'),
  peak: require('../../assets/inside/peak.webp'),
  hoppers: require('../../assets/inside/hoppers.webp'),
  elephants: require('../../assets/inside/elephants.webp'),
  sigiriya: require('../../assets/inside/sigiriya.webp'),
  lotus: require('../../assets/inside/lotus.webp'),
}

type Cover = { title: string; worldType: string; coverImage?: string | null }
export function fallback(arc: Cover) {
  if (/galle fort/i.test(arc.title)) return art.galle
  if (/ella/i.test(arc.title)) return art.ella
  if (/tea country|hills/i.test(arc.title)) return art.peak
  if (/surf|wave/i.test(arc.title)) return art.surf
  switch (arc.worldType) {
    case 'WILD':
      return art.elephants
    case 'MOVE':
      return art.palms
    case 'RESTORE':
      return art.lotus
    case 'TASTE':
      return art.hoppers
    case 'ROOTS':
      return art.sigiriya
    default:
      return art.shore
  }
}

const coverFrame: ImageStyle = { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' }

// The seed uses the same five sample URLs for unrelated destinations.
const samplePhoto =
  /1585937421612-70a008356fbe|1549366021-9f761d450615|1502680390469-be75c86b636f|1586861635167-e5223aadc9fe|1564501049412-61c2a3083791|picsum\.photos|source\.unsplash\.com/
export function CoverPhoto({
  arc,
  style = StyleSheet.absoluteFill,
}: {
  arc: Cover
  style?: StyleProp<ImageStyle>
}) {
  const uri = arc.coverImage
  const [failed, setFailed] = useState<string>()
  const showRemote = uri && uri !== failed && !samplePhoto.test(uri)
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: '#174749' }, style]}>
      <Image source={fallback(arc)} style={coverFrame} resizeMode="cover" />
      {showRemote && (
        <Image
          key={uri}
          source={{ uri }}
          style={coverFrame}
          onError={() => setFailed(uri)}
          resizeMode="cover"
        />
      )}
    </View>
  )
}
export function Shade() {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={['#020e10a6', 'transparent', '#00000025', '#040707b5', '#0C0D0E']}
      locations={[0, 0.22, 0.42, 0.7, 0.84]}
      style={StyleSheet.absoluteFill}
    />
  )
}
export function Mark({ small = false }: { small?: boolean }) {
  return (
    <View style={s.row}>
      <Svg width={28} height={26} viewBox="0 0 40 36">
        <Path
          fill={small ? 'white' : lime}
          d="M40 1H17C12 1 9 3 7 7L2 16h12l4-7h17zM0 35h23c5 0 8-2 10-6l5-9H26l-4 7H5ZM2 16l6-5 30 9-6 5Z"
        />
      </Svg>
      {!small && <Text style={s.wordmark}>serendigo</Text>}
    </View>
  )
}
export function Round({
  icon,
  label,
  onPress,
  light = false,
  active = false,
  large = false,
}: {
  icon: Icon
  label: string
  onPress: () => void
  light?: boolean
  active?: boolean
  large?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        s.circle,
        light && s.white,
        large && s.large,
        active && { backgroundColor: lime },
        pressed && s.press,
      ]}
    >
      <Feather name={icon} size={large ? 24 : 21} color={light || active ? ink : 'white'} />
    </Pressable>
  )
}
export function Action({
  label,
  onPress,
  icon = 'arrow-right',
  dark = false,
  busy = false,
  disabled = false,
}: {
  label: string
  onPress: () => void
  icon?: Icon
  dark?: boolean
  busy?: boolean
  disabled?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy || disabled}
      accessibilityState={{ busy, disabled: !!(busy || disabled) }}
      onPress={onPress}
      style={({ pressed }) => [s.action, dark && s.ink, (pressed || disabled) && s.press]}
    >
      <Text style={[s.actionLabel, dark && s.light]}>{label}</Text>
      {busy ? (
        <ActivityIndicator color={dark ? lime : ink} />
      ) : (
        <Feather name={icon} size={21} color={dark ? lime : ink} />
      )}
    </Pressable>
  )
}
export function Message({
  title,
  busy,
  retry,
  back,
}: {
  title: string
  busy?: boolean
  retry?: () => void
  back?: () => void
}) {
  return (
    <SafeAreaView style={[s.fill, s.ink, s.pad]}>
      {back && <Round label="Back" icon="arrow-left" onPress={back} />}
      <View style={[s.fill, s.center, s.stack]}>
        {busy && <ActivityIndicator size="large" color={lime} />}
        <Text style={[s.h3, s.light, { textAlign: 'center' }]}>{title}</Text>
        {retry && <Action label="Try again" icon="refresh-cw" onPress={retry} />}
      </View>
    </SafeAreaView>
  )
}
export const s = StyleSheet.create({
  fill: { flex: 1 },
  ink: { backgroundColor: ink },
  white: { backgroundColor: 'white' },
  light: { color: 'white' },
  lime: { color: lime },
  center: { justifyContent: 'center', alignItems: 'center' },
  pad: { paddingHorizontal: 24, paddingVertical: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  split: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  stack: { gap: 16 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 15,
    minHeight: 42,
    borderRadius: 30,
    backgroundColor: '#07191866',
    borderWidth: 1,
    borderColor: '#ffffff50',
  },
  circle: {
    width: 45,
    height: 45,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0612117a',
    borderColor: '#ffffff4d',
    borderWidth: 1,
  },
  large: { width: 58, height: 58 },
  press: { opacity: 0.6 },
  action: {
    minHeight: 58,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 38,
    backgroundColor: lime,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  actionLabel: {
    fontFamily: font.heavy,
    fontSize: 17,
    letterSpacing: -0.6,
    color: ink,
    flexShrink: 1,
  },
  wordmark: {
    fontFamily: font.heavy,
    fontSize: 24,
    letterSpacing: -1.65,
    color: 'white',
    lineHeight: 32,
  },
  hero: { fontFamily: font.heavy, fontSize: 62, lineHeight: 65, letterSpacing: -4, color: 'white' },
  title: { fontFamily: font.heavy, fontSize: 38, lineHeight: 45, letterSpacing: -2, color: ink },
  h2: { fontFamily: font.heavy, fontSize: 31, lineHeight: 37, letterSpacing: -1.6, color: ink },
  h3: { fontFamily: font.heavy, fontSize: 18, letterSpacing: -0.65, color: ink },
  body: {
    fontFamily: font.body,
    fontSize: 16,
    lineHeight: 25,
    letterSpacing: -0.3,
    color: '#494f50',
  },
  label: { fontFamily: font.bold, fontSize: 14, letterSpacing: -0.2, color: ink },
  meta: { fontFamily: font.body, fontSize: 13, lineHeight: 19, color: muted },
  kicker: {
    fontFamily: font.heavy,
    fontSize: 11,
    letterSpacing: 1.55,
    textTransform: 'uppercase',
    color: muted,
  },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#d6dbd7' },
  thumb: { width: 56, height: 56, borderRadius: 15 },
})
