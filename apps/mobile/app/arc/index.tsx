import { useState } from 'react'
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useArcs, type ArcPin } from '@/src/hooks/useArcs'
import { Action, CoverPhoto, Round, goBack, ink, lime, s, useStatus } from '@/src/inside/ui'
import { useSaved } from '@/src/inside/useSaved'

type Filter = 'ALL' | ArcPin['worldType']
const filters: Filter[] = ['ALL', 'TASTE', 'WILD', 'MOVE', 'ROOTS', 'RESTORE']

export default function ArcBrowseScreen() {
  useStatus(false)
  const { top, bottom } = useSafeAreaInsets()
  const { data = [], isLoading, isRefetching, error, refetch } = useArcs()
  const [filter, setFilter] = useState<Filter>('ALL')
  const saved = useSaved()
  const rows = filter === 'ALL' ? data : data.filter((a) => a.worldType === filter)
  return (
    <View style={[s.white, s.fill, { paddingTop: top + 5 }]}>
      <View style={[s.row, { paddingHorizontal: 16 }]}>
        <Round label="Back" icon="arrow-left" light onPress={goBack} />
        <Text style={s.h2}>All routes</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={[s.row, { paddingHorizontal: 22, paddingVertical: 16 }]}
      >
        {filters.map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: key === filter }}
            onPress={() => setFilter(key)}
            style={[s.pill, { backgroundColor: key === filter ? ink : '#F0F2EF' }]}
          >
            <Text style={[s.label, key === filter && s.lime, { textTransform: 'capitalize' }]}>
              {key.toLowerCase()}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <FlatList
        data={rows}
        refreshing={isRefetching}
        onRefresh={refetch}
        keyExtractor={(arc) => arc.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: bottom + 10, gap: 20 }}
        ListEmptyComponent={
          error ? (
            <Action label="Try again" dark onPress={() => refetch()} />
          ) : (
            <Text style={s.meta}>
              {isLoading ? 'Loading routes…' : 'No routes in this category yet'}
            </Text>
          )
        }
        renderItem={({ item: arc }) => {
          const active = saved.ids.includes(arc.id)
          return (
            <View style={{ borderRadius: 25, overflow: 'hidden' }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push(`/arc/${arc.id}`)}
                style={{ minHeight: 255, justifyContent: 'flex-end', padding: 20 }}
              >
                <CoverPhoto arc={arc} />
                <LinearGradient
                  colors={['#0B111508', '#060B0CDF']}
                  locations={[0.23, 1]}
                  style={StyleSheet.absoluteFill}
                />
                <View style={[s.row, { marginBottom: 8, marginTop: 80 }]}>
                  <Feather name="map-pin" color={lime} size={15} />
                  <Text style={[s.kicker, s.light]}>
                    {arc.district || arc.province.replace(/_/g, ' ')} · {arc.chapters.length}{' '}
                    {arc.chapters.length === 1 ? 'stop' : 'stops'}
                  </Text>
                </View>
                <View style={s.split}>
                  <Text style={[s.fill, s.h2, s.light, { fontSize: 26, lineHeight: 31 }]}>
                    {arc.title}
                  </Text>
                  <Feather name="arrow-up-right" size={23} color="white" />
                </View>
              </Pressable>
              <View style={{ position: 'absolute', right: 16, top: 16 }}>
                <Round
                  icon="heart"
                  active={active}
                  label={(active ? 'Unsave ' : 'Save ') + arc.title}
                  onPress={() => saved.toggle(arc.id)}
                />
              </View>
            </View>
          )
        }}
      />
    </View>
  )
}
