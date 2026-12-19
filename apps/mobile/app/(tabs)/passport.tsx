import { Image, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { Feather } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuthStore } from '@/src/stores/authStore'
import { fetchPassport, type ProvinceStamp } from '@/src/services/passport'
import { Action, art, Round, s, useStatus, lime, type Icon } from '@/src/inside/ui'

const symbols: Record<string, Icon> = {
  western: 'sun',
  central: 'wind',
  southern: 'anchor',
  northern: 'star',
  eastern: 'sunrise',
  north_western: 'feather',
  north_central: 'compass',
  uva: 'coffee',
  sabaragamuwa: 'triangle',
}
function Stamp({ province }: { province: ProvinceStamp }) {
  const color = province.isComplete ? lime : '#A3AEAA'
  return (
    <View style={[s.center, { width: '31%', gap: 7 }]}>
      <View
        style={[
          s.center,
          { width: 72, height: 72, borderRadius: 36, borderWidth: 1.4, borderColor: color },
        ]}
      >
        <View
          style={[
            s.center,
            {
              width: 60,
              height: 60,
              borderRadius: 30,
              borderColor: color,
              borderWidth: 1,
              borderStyle: 'dashed',
            },
          ]}
        >
          <Feather name={symbols[province.provinceSlug] || 'map-pin'} size={25} color={color} />
        </View>
      </View>
      <Text style={[s.label, s.light, { textAlign: 'center' }]}>{province.provinceName}</Text>
      <Text style={[s.meta, { color }]}>
        {province.isComplete
          ? 'Stamped'
          : province.totalArcs
            ? province.completedArcs + ' / ' + province.totalArcs + ' routes'
            : 'Coming soon'}
      </Text>
    </View>
  )
}

export default function Collection() {
  useStatus(true)
  const { top } = useSafeAreaInsets()
  const { isLoggedIn, user } = useAuthStore()
  const {
    data = [],
    error,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({ queryKey: ['passport', user?.id], queryFn: fetchPassport, enabled: isLoggedIn })
  const stamped = data.filter((p) => p.isComplete).length
  const profile = () => router.push(isLoggedIn ? '/profile' : '/(auth)/login')
  return (
    <ScrollView
      style={s.ink}
      contentContainerStyle={[s.pad, { paddingTop: top + 18, paddingBottom: 36, gap: 22 }]}
      refreshControl={
        isLoggedIn ? (
          <RefreshControl tintColor={lime} refreshing={isRefetching} onRefresh={refetch} />
        ) : undefined
      }
    >
      <View style={s.split}>
        <Text style={[s.title, s.light]}>Collection</Text>
        <Round label={isLoggedIn ? 'Profile' : 'Sign in'} icon="user" onPress={profile} />
      </View>
      <LinearGradient
        colors={['#000000', '#000000', '#101515']}
        locations={[0, 0.78, 1]}
        style={[
          s.center,
          {
            borderRadius: 28,
            borderWidth: 1,
            borderColor: '#272C2A',
            padding: 20,
            paddingBottom: 26,
            gap: 7,
          },
        ]}
      >
        <View style={{ width: '100%', aspectRatio: 1.12 }}>
          <Image source={art.barrel} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        </View>
        <Text style={[s.kicker, s.lime]}>Sri Lanka</Text>
        <Text style={[s.h2, s.light]}>My passport</Text>
      </LinearGradient>
      <View style={s.split}>
        <Text style={[s.h3, s.light, { fontSize: 23 }]}>Province stamps</Text>
        <Text style={[s.meta, { color: '#ACB1AF' }]}>
          {isLoggedIn && data.length ? stamped + ' / ' + data.length : '9 provinces'}
        </Text>
      </View>
      {!isLoggedIn ? (
        <View style={s.stack}>
          <Text style={[s.body, { color: '#B9BFBA' }]}>
            Finish routes across Sri Lanka to collect province stamps in your passport.
          </Text>
          <Action label="Sign in to collect" onPress={profile} />
        </View>
      ) : isLoading ? (
        <Text style={s.light}>Loading stamps…</Text>
      ) : error ? (
        <Action label="Reload passport" onPress={() => refetch()} />
      ) : (
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 25 }}
        >
          {data.map((province) => (
            <Stamp key={province.provinceId} province={province} />
          ))}
        </View>
      )}
      {isLoggedIn && (
        <Pressable onPress={profile} accessibilityRole="button" style={[s.split, { minHeight: 48 }]}>
          <Text style={[s.h3, s.light]}>My badges</Text>
          <Feather name="arrow-up-right" size={21} color={lime} />
        </Pressable>
      )}
    </ScrollView>
  )
}
