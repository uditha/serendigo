import { useState } from 'react'
import { Image, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuthStore } from '@/src/stores/authStore'
import { fetchFromApi } from '@/src/services/api'
import { Action, art, ink, lime, Mark, Round, s, Shade, useStatus } from '@/src/inside/ui'
import { destination, traveller, worlds, type World } from '@/src/inside/journey'

const choices = {
  TASTE: {
    name: 'The Gourmand',
    image: art.hoppers,
    blurb: 'Your next stop might be the little stall with the longest queue.',
    answers: [
      'Find the best kottu in town',
      'A recipe from a local cook',
      'Street food in Colombo Fort',
    ],
  },
  WILD: {
    name: 'The Adventurer',
    image: art.elephants,
    blurb: 'You’ll get up before dawn for a glimpse of a leopard in Yala.',
    answers: ['Track leopards in Yala', 'A wildlife photograph', 'Watching sea turtles from afar'],
  },
  MOVE: {
    name: 'The Wanderer',
    image: art.surf,
    blurb: 'A surf break or a mountain trail is reason enough to take the long way.',
    answers: ['Catch a wave in Weligama', 'A new personal best', 'An evening surf session'],
  },
  ROOTS: {
    name: 'The Storyteller',
    image: art.galle,
    blurb: 'You look for the stories behind the old gates and narrow streets.',
    answers: [
      'Walk the walls of Galle Fort',
      'A story passed down for years',
      'A dance performance in Kandy',
    ],
  },
  RESTORE: {
    name: 'The Seeker',
    image: art.peak,
    blurb: 'Your favourite moments leave room to linger over one more cup of tea.',
    answers: [
      'Take a slow morning in the hills',
      'A little more peace of mind',
      'Sunset and tea on a hilltop',
    ],
  },
}
const questions = [
  'You have a free day. What comes first?',
  'What would you bring home?',
  'How does your perfect day end?',
]

export default function Quiz() {
  const [answers, setAnswers] = useState<World[]>([])
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { user, token, setAuth } = useAuthStore()
  const client = useQueryClient()
  const { top, bottom } = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const target = destination(useLocalSearchParams())
  const result = step === questions.length ? traveller(answers) : undefined
  const selected = answers[step]
  useStatus(!!result)
  function leave() {
    router.dismissTo(target ?? '/')
  }
  async function finish(profile = false) {
    if (!result || busy) return
    if (!user || !token) {
      router.replace('/(auth)/login')
      return
    }
    setBusy(true)
    setError('')
    try {
      await fetchFromApi('/api/user/character', {
        method: 'PATCH',
        body: JSON.stringify({ character: result }),
      })
      if (token !== useAuthStore.getState().token) return
      setAuth(token, { ...user, travellerCharacter: result })
      client.invalidateQueries({ queryKey: ['story'] })
      if (profile) router.dismissTo('/profile')
      else leave()
    } catch {
      setError('We couldn’t save your travel style. Try again or skip for now.')
    } finally {
      setBusy(false)
    }
  }
  const back = () => {
    setError('')
    if (step > 0) setStep(step - 1)
    else leave()
  }
  if (result) {
    const persona = choices[result]
    return (
      <View style={[s.fill, s.ink]}>
        <Image source={persona.image} style={{ position: 'absolute', width: '100%', height: '100%' }} />
        <Shade />
        <ScrollView
          contentContainerStyle={[
            s.pad,
            { flexGrow: 1, paddingTop: top + 8, paddingBottom: Math.max(18, bottom) },
          ]}
        >
          <View style={s.split}>
            <Mark />
            <Round
              label="Change answers"
              icon="edit-2"
              onPress={() => {
                if (!busy) back()
              }}
            />
          </View>
          <View style={[s.stack, { marginTop: 'auto', paddingTop: height * 0.23 }]}>
            <Text style={[s.kicker, s.lime]}>Your travel style</Text>
            <Text style={[s.hero, { fontSize: 53, lineHeight: 56, letterSpacing: -2.8 }]}>
              {persona.name}
              <Text style={s.lime}>.</Text>
            </Text>
            <Text style={[s.body, s.light]}>{persona.blurb}</Text>
            {!!error && (
              <Text accessibilityRole="alert" style={s.light}>
                {error}
              </Text>
            )}
            <Action
              label={target ? 'Back to my route' : 'Explore routes'}
              busy={busy}
              onPress={() => finish()}
            />
            <Pressable
              style={[s.center, { minHeight: 44 }]}
              accessibilityRole="button"
              disabled={busy}
              onPress={() => (error ? leave() : finish(true))}
            >
              <Text style={[s.label, s.light]}>{error ? 'Skip for now' : 'View profile'}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    )
  }
  return (
    <View style={[s.fill, s.white]}>
      <ScrollView
        key={step}
        contentContainerStyle={[
          s.pad,
          { paddingTop: top + 7, paddingBottom: Math.max(16, bottom), flexGrow: 1 },
        ]}
      >
        <View style={s.split}>
          <Round light icon="arrow-left" label="Back" onPress={back} />
          <Text style={s.label}>Travel style</Text>
          <Pressable
            accessibilityRole="button"
            onPress={leave}
            style={[s.center, { minHeight: 44, minWidth: 45 }]}
          >
            <Text style={s.label}>Skip</Text>
          </Pressable>
        </View>
        <View style={[s.row, { marginVertical: 17 }]}>
          {questions.map((q, i) => (
            <View
              key={q}
              style={{
                flex: 1,
                height: 4,
                backgroundColor: i <= step ? ink : '#E4E8E4',
                borderRadius: 3,
              }}
            />
          ))}
        </View>
        <Text style={s.kicker}>
          Question 0{step + 1} / 0{questions.length}
        </Text>
        <Text style={[s.h2, { marginTop: 10, marginBottom: 22 }]}>{questions[step]}</Text>
        <View accessibilityRole="radiogroup" style={{ gap: 10, paddingBottom: 24 }}>
          {worlds.map((world) => {
            const option = choices[world]
            const chosen = selected === world
            return (
              <Pressable
                key={world}
                accessibilityRole="radio"
                accessibilityState={{ checked: chosen }}
                onPress={() => setAnswers([...answers.slice(0, step), world])}
                style={[
                  s.row,
                  {
                    backgroundColor: chosen ? ink : '#F4F6F3',
                    borderRadius: 19,
                    padding: 9,
                    paddingRight: 16,
                    gap: 13,
                  },
                ]}
              >
                <Image source={option.image} style={s.thumb} />
                <Text style={[s.fill, s.label, chosen && s.light, { fontSize: 15 }]}>
                  {option.answers[step]}
                </Text>
                <View
                  style={[
                    s.center,
                    {
                      width: 22,
                      height: 22,
                      borderWidth: 1,
                      borderColor: chosen ? lime : '#C6CCC7',
                      borderRadius: 11,
                      backgroundColor: chosen ? lime : 'transparent',
                    },
                  ]}
                >
                  {chosen && <Feather name="check" size={15} color={ink} />}
                </View>
              </Pressable>
            )
          })}
        </View>
        <View style={{ marginTop: 'auto' }}>
          <Action
            dark
            disabled={!selected}
            label={step === 2 ? 'See my travel style' : 'Next'}
            onPress={() => setStep(step + 1)}
          />
        </View>
      </ScrollView>
    </View>
  )
}
