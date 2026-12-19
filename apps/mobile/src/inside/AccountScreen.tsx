import { useRef, useState } from 'react'
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native'
import { Feather, FontAwesome } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useGoogleAuth } from '@/src/hooks/useGoogleAuth'
import { useQueryClient } from '@tanstack/react-query'
import { useArcs } from '@/src/hooks/useArcs'
import { useAuthStore, type AuthUser } from '@/src/stores/authStore'
import { fetchFromApi } from '@/src/services/api'
import { Action, art, CoverPhoto, goBack, ink, lime, Mark, muted, Round, s, useStatus } from './ui'
import { authStyles as styles } from './authStyles'
import { destination, selection } from './journey'

type Session = { token: string; user: AuthUser }
type Field = 'name' | 'email' | 'password'

export function AccountScreen({ mode }: { mode: 'login' | 'register' }) {
  useStatus(true)
  const registering = mode === 'register'
  const { top, bottom } = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const params = selection(useLocalSearchParams())
  const { data: arcs = [] } = useArcs()
  const arc = arcs.find((a) => a.id === params.arcId)
  const stop = arc?.chapters.find((c) => c.id === params.chapterId)
  const place = stop?.title || arc?.title.split(':')[0]
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [reveal, setReveal] = useState(false)
  const [focused, setFocused] = useState<Field>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const emailRef = useRef<TextInput>(null)
  const passwordRef = useRef<TextInput>(null)
  const client = useQueryClient()
  const setAuth = useAuthStore((s) => s.setAuth)
  const finish = ({ token, user }: Session) => {
    if (!token || !user?.id) {
      setError('Sign-in did not finish. Please try again.')
      return
    }
    setAuth(token, user)
    if (params.arcId) client.invalidateQueries({ queryKey: ['arc-progress', params.arcId, user.id] })
    if (registering) return router.replace({ pathname: '/onboarding/welcome', params })
    const target = destination(params)
    if (target) router.dismissTo(target)
    else goBack()
  }
  const google = useGoogleAuth(finish)
  const busy = loading || google.loading
  const submit = async () => {
    if (busy) return
    if (registering && !name.trim()) return setError('Enter your name to continue.')
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    if (!password) return setError('Enter your password.')
    if (registering && password.length < 8)
      return setError('Use at least 8 characters for your password.')
    setError('')
    setLoading(true)
    try {
      const session = await fetchFromApi<Session>(
        registering ? '/api/auth/sign-up/email' : '/api/auth/sign-in/email',
        {
          method: 'POST',
          body: JSON.stringify({
            ...(registering ? { name: name.trim() } : {}),
            email: email.trim(),
            password,
          }),
        },
      )
      finish(session)
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Could not reach SerendiGO. Check your connection and try again.'
          : err instanceof Error
            ? err.message
            : 'Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }
  const field = (key: Field) => {
    const secret = key === 'password'
    const label = key === 'name' ? 'Your name' : secret ? 'Password' : 'Email address'
    return (
      <View key={key} style={[styles.field, focused === key && styles.focused]}>
        <Feather
          name={secret ? 'lock' : key === 'email' ? 'mail' : 'user'}
          size={19}
          color={focused === key ? ink : muted}
        />
        <TextInput
          ref={key === 'email' ? emailRef : secret ? passwordRef : undefined}
          style={styles.input}
          editable={!busy}
          value={key === 'name' ? name : secret ? password : email}
          autoCapitalize={key === 'name' ? 'words' : 'none'}
          autoCorrect={false}
          autoComplete={secret ? (registering ? 'new-password' : 'current-password') : key}
          keyboardType={key === 'email' ? 'email-address' : 'default'}
          secureTextEntry={secret && !reveal}
          accessibilityLabel={label}
          placeholder={secret && registering ? 'Password (8+ characters)' : label}
          placeholderTextColor="#69726E"
          onFocus={() => setFocused(key)}
          onBlur={() => setFocused(undefined)}
          onChangeText={(value) => {
            setError('')
            const update = key === 'name' ? setName : secret ? setPassword : setEmail
            update(value)
          }}
          returnKeyType={secret ? 'done' : 'next'}
          onSubmitEditing={() => {
            if (secret) void submit()
            else if (key === 'name') emailRef.current?.focus()
            else passwordRef.current?.focus()
          }}
        />
        {secret && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={reveal ? 'Hide password' : 'Show password'}
            style={styles.eye}
            onPress={() => setReveal(!reveal)}
          >
            <Feather name={reveal ? 'eye-off' : 'eye'} size={19} color={muted} />
          </Pressable>
        )}
      </View>
    )
  }
  return (
    <KeyboardAvoidingView
      style={[s.fill, s.ink]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.hero,
            { minHeight: Math.max(top + 145, Math.min(420, height * (registering ? 0.356 : 0.412))) },
          ]}
        >
          {arc ? (
            <CoverPhoto arc={arc} />
          ) : (
            <Image source={art.shore} style={{ position: 'absolute', width: '100%', height: '100%' }} />
          )}
          <LinearGradient
            style={StyleSheet.absoluteFill}
            colors={['#06161CB0', '#06201D00', '#00100BB8']}
            locations={[0, 0.51, 1]}
          />
          <View style={[s.split, { paddingTop: top + 8, paddingHorizontal: 23 }]}>
            <Mark />
            <Round icon="x" label="Close" onPress={goBack} />
          </View>
          <View
            style={[
              s.row,
              { marginTop: 'auto', paddingTop: 24, paddingBottom: 56, paddingHorizontal: 25 },
            ]}
          >
            <Feather name={place ? 'flag' : 'map-pin'} color={lime} size={16} />
            <Text style={[s.kicker, s.light, s.fill]} numberOfLines={2}>
              {place && arc
                ? place +
                  '  ·  ' +
                  (stop
                    ? 'Stop ' + stop.order
                    : arc.chapters.length + (arc.chapters.length === 1 ? ' stop' : ' stops'))
                : 'Sri Lanka'}
            </Text>
          </View>
        </View>
        <View style={[styles.sheet, { paddingBottom: Math.max(bottom, 18) }]}>
          <Text style={s.title}>
            {registering ? 'Join SerendiGO' : 'Welcome back'}
            <Text style={{ color: '#76A71B' }}>.</Text>
          </Text>
          <Text style={styles.sub}>
            {place
              ? (registering ? 'Create an account to explore ' : 'Sign in to continue to ') + place + '.'
              : registering
                ? 'Keep your photos, routes and stamps together.'
                : 'Sign in to pick up where you left off.'}
          </Text>
          <View style={{ gap: 12 }}>
            {registering && field('name')}
            {field('email')}
            {field('password')}
            {!!(error || google.error) && (
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
                {error || google.error}
              </Text>
            )}
            <View style={{ marginTop: 6 }}>
              <Action
                dark
                busy={loading}
                disabled={google.loading}
                onPress={submit}
                label={registering ? 'Create account' : 'Sign in'}
              />
            </View>
            <View style={[s.row, { marginVertical: 3, gap: 14 }]}>
              <View style={[s.fill, s.divider]} />
              <Text style={s.meta}>or</Text>
              <View style={[s.fill, s.divider]} />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError('')
                google.signInWithGoogle()
              }}
              disabled={busy || !google.ready}
              style={({ pressed }) => [styles.google, (pressed || !google.ready || busy) && s.press]}
            >
              {google.loading ? (
                <ActivityIndicator color={ink} />
              ) : (
                <>
                  <FontAwesome name="google" color={ink} size={18} />
                  <Text style={[s.label, { fontSize: 16 }]}>Continue with Google</Text>
                </>
              )}
            </Pressable>
          </View>
          <Pressable
            style={styles.foot}
            accessibilityRole="link"
            disabled={busy}
            onPress={() =>
              router.replace({ pathname: registering ? '/(auth)/login' : '/(auth)/register', params })
            }
          >
            <Text style={[s.meta, { fontSize: 14 }]}>
              {registering ? 'Already a member?' : 'New to SerendiGO?'}
            </Text>
            <Text style={styles.link}>{registering ? 'Sign in' : 'Create an account'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
