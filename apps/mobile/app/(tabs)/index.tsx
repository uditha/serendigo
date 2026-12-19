import { Image, ImageBackground, RefreshControl, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native'
import { useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { ChevronRight, Compass, QrCode, Zap, MapPin, Layers } from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { spacing, typography, AppColors } from '@/src/theme'
import { useTheme } from '@/src/hooks/useTheme'
import { useAuthStore } from '@/src/stores/authStore'
import { useArcs, type ArcPin } from '@/src/hooks/useArcs'
import { fetchStory, type Journey } from '@/src/services/story'
import { WORLD_COLORS, WORLD_EMOJI } from '@/src/constants/world'
import { useFlashDeals } from '@/src/hooks/useFlashDeals'

const CHARACTER_CONFIG: Record<string, { emoji: string; label: string; color: string; dark: string }> = {
  TASTE:   { emoji: '🍛', label: 'The Taster',     color: '#E8832A', dark: '#7A3A0A' },
  WILD:    { emoji: '🐘', label: 'The Explorer',   color: '#2D9E6E', dark: '#0E4A2E' },
  MOVE:    { emoji: '🏄', label: 'The Adventurer', color: '#2980B9', dark: '#0A3555' },
  ROOTS:   { emoji: '🏛️', label: 'The Historian',  color: '#9B59B6', dark: '#3D1A5A' },
  RESTORE: { emoji: '🌿', label: 'The Wanderer',   color: '#27AE8F', dark: '#0A3D30' },
}

const DEFAULT_HERO_DARK = '#0D1321'
const DEFAULT_HERO_MID = '#1A2845'
const DEFAULT_HERO_ACCENT = '#C85C0D'

const WORLD_FALLBACK_IMAGES: Record<string, string> = {
  TASTE: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
  WILD: 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80',
  MOVE: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=80',
  ROOTS: 'https://images.unsplash.com/photo-1580849198843-0a1b496b1f86?auto=format&fit=crop&w=1200&q=80',
  RESTORE: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
}

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=1200&q=80'

const makeStyles = (colors: AppColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  scrollContent: { paddingBottom: spacing.xxl },
  journalBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 520,
    overflow: 'hidden',
  },
  paperWash: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.primary + '12',
    top: 270,
    right: -120,
  },
  mapWash: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.secondary + '10',
    top: 430,
    left: -80,
  },

  // ─── Hero (player card) ───────────────────────────────────────
  hero: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  heroImageBackdrop: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.54,
  },
  heroImageScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  heroTextureCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    top: 82,
    right: -86,
  },
  heroTextureLine: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 28,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  heroGreeting: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  avatarPhoto: { width: 44, height: 44, borderRadius: 22 },
  avatarText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 17, color: 'white' },

  heroLead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  heroLeadText: {
    flex: 1,
    paddingTop: spacing.xs,
  },
  heroKicker: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    color: 'rgba(255,255,255,0.62)',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  heroTitle: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 38,
    color: 'white',
    lineHeight: 42,
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.68)',
    marginTop: spacing.sm,
  },
  characterBadge: {
    width: 72,
    height: 72,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    transform: [{ rotate: '4deg' }],
  },
  characterBadgeEmoji: { fontSize: 36 },
  dailyPass: {
    marginTop: spacing.lg,
    borderRadius: 26,
    padding: spacing.md,
    backgroundColor: 'rgba(253,250,245,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  dailyPassImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 150,
    opacity: 0.42,
  },
  dailyPassImageFade: {
    flex: 1,
  },
  dailyPassTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  dailyPassLabel: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.6)',
  },
  dailyPassStamp: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.48)',
    borderRadius: 14,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    transform: [{ rotate: '-6deg' }],
  },
  dailyPassStampText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    color: 'rgba(255,255,255,0.86)',
    letterSpacing: 1,
  },
  dailyPassTitle: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 25,
    lineHeight: 30,
    color: 'white',
    marginBottom: spacing.sm,
  },
  dailyPassMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dailyPassMetaText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: 'rgba(255,255,255,0.68)',
  },
  dailyPassFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    paddingTop: spacing.md,
  },
  dailyPassStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  // Character orb
  characterOrb: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
    marginBottom: spacing.md,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 28,
    shadowOpacity: 0.6,
    elevation: 12,
  },
  characterOrbEmoji: { fontSize: 54, lineHeight: 64 },

  heroName: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 40,
    color: 'white',
    textAlign: 'center',
    lineHeight: 46,
    letterSpacing: -0.5,
  },
  heroCharacterLabel: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: spacing.md,
  },
  fieldNote: {
    marginTop: spacing.md,
    backgroundColor: 'rgba(253,250,245,0.12)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    padding: spacing.md,
    overflow: 'hidden',
  },
  fieldNoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  fieldNoteLabel: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.58)',
  },
  fieldNoteStamp: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.42)',
    borderRadius: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    transform: [{ rotate: '-5deg' }],
  },
  fieldNoteStampText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    color: 'rgba(255,255,255,0.82)',
    letterSpacing: 1,
  },
  fieldNoteText: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.74)',
  },

  // Hero stats row
  heroStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  heroStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  heroStatValue: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 14,
    color: '#FFD97D',
  },
  heroStatLabel: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },

  // Sign in nudge (logged out)
  signInNudge: {
    marginTop: spacing.md,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 24,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  signInNudgeText: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 14,
    color: 'white',
    textAlign: 'center',
  },

  // ─── Inner content ─────────────────────────────────────────────
  inner: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.xl,
  },

  // ─── Quiz prompt ───────────────────────────────────────────────
  quizPrompt: {
    borderRadius: 20,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  quizPromptTitle: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 22,
    color: 'white',
    textAlign: 'center',
  },
  quizPromptSub: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  quizPromptBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  quizPromptBtnText: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 14,
    color: 'white',
  },

  // ─── Section headers ───────────────────────────────────────────
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionEyebrow: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 3,
  },
  sectionTitle: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 26,
    color: colors.textPrimary,
    lineHeight: 30,
  },
  seeAll: {
    ...typography.caption,
    color: colors.primary,
    fontFamily: 'SpaceGrotesk_500Medium',
    paddingBottom: 2,
  },

  // ─── Journey cards ─────────────────────────────────────────────
  journeyList: { gap: spacing.sm },
  journeyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceWhite,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  journeyAccent: { width: 4, alignSelf: 'stretch' },
  ticketNotchLeft: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.surface,
    left: -8,
    top: '50%',
    marginTop: -8,
  },
  ticketNotchRight: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.surface,
    right: -8,
    top: '50%',
    marginTop: -8,
  },
  journeyEmojiWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    margin: spacing.md,
    marginLeft: spacing.sm,
  },
  journeyEmoji: { fontSize: 22 },
  journeyBody: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingRight: spacing.sm,
    gap: 6,
  },
  journeyTitle: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 15,
    color: colors.textPrimary,
  },
  journeyMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  journeyProgress: { ...typography.caption, color: colors.textTertiary },
  journeyPct: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 12,
    color: colors.textSecondary,
  },
  journeyTrack: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  journeyFill: { height: '100%', borderRadius: 2 },

  // ─── Featured arc (cinematic, full-bleed) ──────────────────────
  featuredWrap: {
    marginHorizontal: -spacing.lg,  // bleed to edges
    paddingHorizontal: spacing.lg,
  },
  featuredCard: {
    height: 360,
    overflow: 'hidden',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceWhite,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 22,
    elevation: 8,
  },
  featuredGrad: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  featuredTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    position: 'absolute',
    top: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
  },
  featuredStamp: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl + 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.72)',
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    transform: [{ rotate: '8deg' }],
  },
  featuredStampText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  featuredProvince: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  featuredProvinceText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.3,
  },
  featuredWorldPill: {
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  featuredWorldPillText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    color: 'white',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  featuredTitle: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 32,
    color: 'white',
    lineHeight: 38,
    marginBottom: spacing.sm,
  },
  featuredMeta: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: spacing.lg,
  },
  featuredCta: {
    alignSelf: 'flex-start',
    borderRadius: 14,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  featuredCtaText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 15,
    color: 'white',
    letterSpacing: 0.3,
  },

  // ─── Film strip ─────────────────────────────────────────────────
  filmStrip: {
    marginHorizontal: -spacing.lg,
  },
  filmStripContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  filmCard: {
    width: 175,
    height: 240,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filmGrad: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  filmEmojiBg: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: spacing.md,
  },
  filmEmoji: { fontSize: 52 },
  filmWorldPill: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  filmStampMark: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '10deg' }],
  },
  filmWorldText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 9,
    color: 'white',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  filmTitle: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 17,
    color: 'white',
    lineHeight: 22,
    marginBottom: 4,
  },
  filmMeta: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
  },

  // ─── Action banners ─────────────────────────────────────────────
  redeemBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceWhite,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  redeemIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#E8832A18',
    alignItems: 'center',
    justifyContent: 'center',
  },
  redeemTitle: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 15,
    color: colors.textPrimary,
  },
  redeemSub: { ...typography.caption, color: colors.textTertiary },

  discoverBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    padding: spacing.lg,
  },
  discoverLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  discoverIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  discoverTitle: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: 'white' },
  discoverSub: { ...typography.caption, color: 'rgba(255,255,255,0.65)' },
  discoverArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  discoverArrowText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 18, color: 'white' },

  flashBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: 16,
    padding: spacing.md,
    overflow: 'hidden',
  },
  flashIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashTitle: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 15, color: 'white' },
  flashSub: { ...typography.caption, color: 'rgba(255,255,255,0.65)' },
  flashArrow: { marginLeft: 'auto' },
  flashArrowText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 18, color: 'white' },

  // ─── Empty ─────────────────────────────────────────────────────
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyEmoji: { fontSize: 48 },
  emptyText: { ...typography.body, color: colors.textTertiary, textAlign: 'center' },

  // ─── Auth CTA ───────────────────────────────────────────────────
  authCta: {
    borderRadius: 20,
    overflow: 'hidden',
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  authCtaTitle: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 22,
    color: 'white',
    textAlign: 'center',
  },
  authCtaSub: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
  },
  authCtaButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 14,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  authCtaButtonText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 15, color: 'white' },
})

// ─── Screen ────────────────────────────────────────────────────────────────
export default function TodayScreen() {
  const { top } = useSafeAreaInsets()
  const { colors } = useTheme()
  const styles = makeStyles(colors)
  const { user, isLoggedIn, isLocal, refreshUser } = useAuthStore()
  const queryClient = useQueryClient()
  const { data: arcs, isLoading: arcsLoading, error: arcsError } = useArcs()

  const { data: story } = useQuery({
    queryKey: ['story'],
    queryFn: fetchStory,
    enabled: isLoggedIn,
  })

  const { data: flashDeals } = useFlashDeals()
  const activeFlashDeals = (flashDeals ?? []).filter(
    (d) => new Date(d.expiresAt).getTime() > Date.now()
  )

  const allActiveJourneys = story?.journeys.filter((j) => !j.isComplete) ?? []
  const activeJourneys = allActiveJourneys
    .sort((a, b) => new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime())
    .slice(0, 3)

  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([
      refreshUser(),
      queryClient.invalidateQueries({ queryKey: ['arcs'] }),
      queryClient.invalidateQueries({ queryKey: ['story'] }),
    ])
    setRefreshing(false)
  }

  const character = user?.travellerCharacter ? CHARACTER_CONFIG[user.travellerCharacter] : null

  const greetingLabel = isLocal === true ? 'YOUR ISLAND' : isLocal === false ? 'SRI LANKA AWAITS' : 'TODAY'

  const featuredArc = arcs?.find(
    (a) => user?.travellerCharacter && a.worldType === user.travellerCharacter
  ) ?? arcs?.[0]

  const otherArcs = arcs?.filter((a) => a.id !== featuredArc?.id) ?? []
  const firstName = user?.name?.split(' ')[0] ?? 'traveller'
  const featuredProvince = featuredArc?.province
    ? featuredArc.province.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Sri Lanka'
  const heroImageUri = featuredArc?.coverImage
    ?? (featuredArc ? WORLD_FALLBACK_IMAGES[featuredArc.worldType] : null)
    ?? DEFAULT_FALLBACK_IMAGE

  // Hero gradient: dark base → character accent at bottom
  const heroColors: [string, string, string] = character
    ? ['rgba(13,19,33,0.86)', character.dark + 'D9', character.color + 'CC']
    : ['rgba(13,19,33,0.86)', DEFAULT_HERO_MID + 'D9', DEFAULT_HERO_ACCENT + 'CC']

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      <View pointerEvents="none" style={styles.journalBackdrop}>
        <View style={styles.paperWash} />
        <View style={styles.mapWash} />
      </View>

      {/* ── Hero: Player Card ── */}
      <LinearGradient
        colors={heroColors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.hero, { paddingTop: top + spacing.md }]}
      >
        <ImageBackground
          source={{ uri: heroImageUri }}
          style={styles.heroImageBackdrop}
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(13,19,33,0.2)', 'rgba(13,19,33,0.68)', 'rgba(13,19,33,0.15)']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.heroImageScrim}
          />
        </ImageBackground>
        <View pointerEvents="none" style={styles.heroTextureCircle} />
        <View pointerEvents="none" style={styles.heroTextureLine} />

        <View style={styles.heroTopBar}>
          <Text style={styles.heroGreeting}>{greetingLabel}</Text>
          {isLoggedIn ? (
            <Pressable style={styles.avatarButton} onPress={() => router.push('/profile')}>
              {user?.image
                ? <Image source={{ uri: user.image }} style={styles.avatarPhoto} />
                : <Text style={styles.avatarText}>{(user?.name ?? 'T').charAt(0).toUpperCase()}</Text>
              }
            </Pressable>
          ) : (
            <Pressable style={styles.avatarButton} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.avatarText}>→</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.heroLead}>
          <View style={styles.heroLeadText}>
            <Text style={styles.heroKicker}>
              {character ? `${character.label} route` : 'Adventure pass'}
            </Text>
            <Text style={styles.heroTitle}>
              Where to today, {firstName}?
            </Text>
            <Text style={styles.heroSubtitle}>
              Follow a local trail, capture the moment, and turn the island into your stamp book.
            </Text>
          </View>
          <View style={[styles.characterBadge, {
            backgroundColor: character ? character.color + '24' : 'rgba(232,131,42,0.18)',
          }]}>
            <Text style={styles.characterBadgeEmoji}>
              {character ? character.emoji : '🌴'}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.dailyPass}
          onPress={() => featuredArc ? router.push(`/arc/${featuredArc.id}` as never) : router.push('/arc' as never)}
        >
          <ImageBackground source={{ uri: heroImageUri }} style={styles.dailyPassImage} resizeMode="cover">
            <LinearGradient
              colors={['rgba(13,19,33,0)', 'rgba(13,19,33,0.72)']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.dailyPassImageFade}
            />
          </ImageBackground>
          <View style={styles.dailyPassTop}>
            <Text style={styles.dailyPassLabel}>Today's route</Text>
            <View style={styles.dailyPassStamp}>
              <Text style={styles.dailyPassStampText}>STAMP ME</Text>
            </View>
          </View>
          <Text style={styles.dailyPassTitle} numberOfLines={2}>
            {featuredArc?.title ?? 'Find your first island story'}
          </Text>
          <View style={styles.dailyPassMeta}>
            <MapPin size={13} color="rgba(255,255,255,0.68)" />
            <Text style={styles.dailyPassMetaText}>{featuredProvince}</Text>
            <Text style={styles.dailyPassMetaText}>·</Text>
            <Text style={styles.dailyPassMetaText}>
              {featuredArc ? `${featuredArc.chapters.length} chapters` : 'Choose a world'}
            </Text>
          </View>
          <View style={styles.dailyPassFooter}>
            {isLoggedIn ? (
              <View style={styles.dailyPassStats}>
                <View style={styles.heroStatPill}>
                  <Text style={{ fontSize: 14 }}>🪙</Text>
                  <Text style={styles.heroStatValue}>{user?.serendipityCoins ?? 0}</Text>
                  <Text style={styles.heroStatLabel}>coins</Text>
                </View>
                {allActiveJourneys.length > 0 && (
                  <View style={styles.heroStatPill}>
                    <Layers size={13} color="#FFD97D" />
                    <Text style={styles.heroStatValue}>{allActiveJourneys.length}</Text>
                    <Text style={styles.heroStatLabel}>active</Text>
                  </View>
                )}
              </View>
            ) : (
              <Text style={styles.dailyPassMetaText}>Sign in to save your stamps</Text>
            )}
            <ChevronRight size={18} color="rgba(255,255,255,0.78)" />
          </View>
        </Pressable>

        {!isLoggedIn && (
          <Pressable style={styles.signInNudge} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.signInNudgeText}>Begin your adventure →</Text>
          </Pressable>
        )}
      </LinearGradient>

      {/* ── Inner content ── */}
      <View style={styles.inner}>

        {/* Quiz prompt */}
        {isLoggedIn && !character && (
          <Pressable onPress={() => router.push('/onboarding/quiz')}>
            <LinearGradient
              colors={['#C85C0D', '#E8832A']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.quizPrompt}
            >
              <Text style={styles.quizPromptTitle}>Who are you as a traveller?</Text>
              <Text style={styles.quizPromptSub}>Take a 3-question quiz to find your traveller type</Text>
              <View style={styles.quizPromptBtn}>
                <Text style={styles.quizPromptBtnText}>Start the quiz →</Text>
              </View>
            </LinearGradient>
          </Pressable>
        )}

        {/* Active journeys */}
        {activeJourneys.length > 0 && (
          <View style={{ gap: spacing.md }}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>In your satchel</Text>
                <Text style={styles.sectionTitle}>Your journeys</Text>
              </View>
              {allActiveJourneys.length > 3 && (
                <Pressable onPress={() => router.push('/(tabs)/story' as never)}>
                  <Text style={styles.seeAll}>See all ({allActiveJourneys.length}) →</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.journeyList}>
              {activeJourneys.map((journey) => (
                <JourneyCard key={journey.arcId} journey={journey} styles={styles} colors={colors} />
              ))}
            </View>
          </View>
        )}

        {/* Featured arc header */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>Postcard pick</Text>
            <Text style={styles.sectionTitle}>
              {character ? `${character.label} picks` : 'Featured journey'}
            </Text>
          </View>
          <Pressable onPress={() => router.push('/arc' as never)}>
            <Text style={styles.seeAll}>Browse all →</Text>
          </Pressable>
        </View>

        {/* Featured arc — full-bleed cinematic */}
        {arcsLoading ? (
          <View style={{ height: 300, backgroundColor: colors.textTertiary + '18', borderRadius: 24 }} />
        ) : arcsError ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🗺️</Text>
            <Text style={styles.emptyText}>Could not load journeys — pull to refresh</Text>
          </View>
        ) : featuredArc ? (
          <CinematicArcCard arc={featuredArc} styles={styles} isLoggedIn={isLoggedIn} />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🌴</Text>
            <Text style={styles.emptyText}>No journeys yet — check back soon</Text>
          </View>
        )}

        {/* Film strip */}
        {!arcsLoading && otherArcs.length > 0 && (
          <>
            <View>
              <Text style={styles.sectionEyebrow}>Field routes</Text>
              <Text style={styles.sectionTitle}>More to explore</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filmStrip}
              contentContainerStyle={styles.filmStripContent}
            >
              {otherArcs.map((arc) => (
                <FilmCard key={arc.id} arc={arc} styles={styles} colors={colors} />
              ))}
            </ScrollView>
          </>
        )}

        {/* Redeem coins */}
        {isLoggedIn && (
          <Pressable style={styles.redeemBanner} onPress={() => router.push('/redeem/scan')}>
            <View style={styles.redeemIconWrap}>
              <QrCode size={22} color="#E8832A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.redeemTitle}>Redeem your coins</Text>
              <Text style={styles.redeemSub}>Scan a partner QR for discounts</Text>
            </View>
            <ChevronRight size={16} color={colors.textTertiary} />
          </Pressable>
        )}

        {/* Flash deals */}
        {activeFlashDeals.length > 0 && (
          <Pressable onPress={() => router.push('/flash-deals' as never)}>
            <LinearGradient
              colors={['#C85A12', '#E8832A']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.flashBanner}
            >
              <View style={styles.flashIconWrap}>
                <Zap size={22} color="white" fill="white" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.flashTitle}>
                  {activeFlashDeals.length} Flash Deal{activeFlashDeals.length !== 1 ? 's' : ''} Nearby ⚡
                </Text>
                <Text style={styles.flashSub}>Limited time offers from local partners</Text>
              </View>
              <View style={styles.flashArrow}>
                <Text style={styles.flashArrowText}>→</Text>
              </View>
            </LinearGradient>
          </Pressable>
        )}

        {/* Discover */}
        <Pressable onPress={() => router.push('/discover' as never)}>
          <LinearGradient
            colors={[colors.secondary, '#0F4A58']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.discoverBanner}
          >
            <View style={styles.discoverLeft}>
              <View style={styles.discoverIconWrap}>
                <Compass size={22} color="white" />
              </View>
              <View style={{ gap: 3 }}>
                <Text style={styles.discoverTitle}>Community</Text>
                <Text style={styles.discoverSub}>See what others captured</Text>
              </View>
            </View>
            <View style={styles.discoverArrow}>
              <Text style={styles.discoverArrowText}>→</Text>
            </View>
          </LinearGradient>
        </Pressable>

        {/* Sign in CTA */}
        {!isLoggedIn && (
          <LinearGradient
            colors={['#0D1321', '#1A2845', '#C85C0D']}
            start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
            style={styles.authCta}
          >
            <Text style={styles.authCtaTitle}>Your adventure starts here</Text>
            <Text style={styles.authCtaSub}>Track your captures, earn stamps, collect coins</Text>
            <Pressable style={styles.authCtaButton} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.authCtaButtonText}>Sign in to begin</Text>
            </Pressable>
          </LinearGradient>
        )}

      </View>
    </ScrollView>
  )
}

// ─── Journey card ──────────────────────────────────────────────────────────
function JourneyCard({ journey, styles, colors }: { journey: Journey; styles: ReturnType<typeof makeStyles>; colors: AppColors }) {
  const worldColor = WORLD_COLORS[journey.worldType] ?? colors.primary
  const pct = journey.totalChapters > 0
    ? (journey.capturedChapters / journey.totalChapters) * 100
    : 0

  return (
    <Pressable style={styles.journeyCard} onPress={() => router.push(`/arc/${journey.arcId}` as never)}>
      <View style={styles.ticketNotchLeft} />
      <View style={styles.ticketNotchRight} />
      <View style={[styles.journeyAccent, { backgroundColor: worldColor }]} />
      <View style={[styles.journeyEmojiWrap, { backgroundColor: worldColor + '18' }]}>
        <Text style={styles.journeyEmoji}>{WORLD_EMOJI[journey.worldType]}</Text>
      </View>
      <View style={styles.journeyBody}>
        <Text style={styles.journeyTitle} numberOfLines={1}>{journey.title}</Text>
        <View style={styles.journeyMetaRow}>
          <Text style={styles.journeyProgress}>{journey.capturedChapters}/{journey.totalChapters} chapters</Text>
          <Text style={styles.journeyPct}>{Math.round(pct)}%</Text>
        </View>
        <View style={styles.journeyTrack}>
          <View style={[styles.journeyFill, { width: `${pct}%`, backgroundColor: worldColor }]} />
        </View>
      </View>
      <ChevronRight size={18} color={colors.textTertiary} style={{ marginRight: spacing.sm }} />
    </Pressable>
  )
}

// ─── Cinematic featured arc (full-bleed, all text on image) ───────────────
function CinematicArcCard({ arc, styles, isLoggedIn }: { arc: ArcPin; styles: ReturnType<typeof makeStyles>; isLoggedIn: boolean }) {
  const worldColor = WORLD_COLORS[arc.worldType] ?? '#E8832A'
  const onPress = () => router.push(`/arc/${arc.id}` as never)
  const onStart = () => isLoggedIn ? onPress() : router.push('/(auth)/login' as never)
  const province = arc.province.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  return (
    <View style={styles.featuredWrap}>
      <Pressable style={styles.featuredCard} onPress={onPress}>
        {arc.coverImage ? (
          <ImageBackground source={{ uri: arc.coverImage }} style={{ flex: 1 }} resizeMode="cover">
            <LinearGradient
              colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.85)']}
              style={styles.featuredGrad}
            >
              {/* Top labels */}
              <View style={styles.featuredTopRow}>
                <View style={styles.featuredProvince}>
                  <MapPin size={10} color="rgba(255,255,255,0.75)" />
                  <Text style={styles.featuredProvinceText}>{province}</Text>
                </View>
                <View style={[styles.featuredWorldPill, { backgroundColor: worldColor }]}>
                  <Text style={styles.featuredWorldPillText}>{WORLD_EMOJI[arc.worldType]} {arc.worldType}</Text>
                </View>
              </View>
              {/* Bottom content */}
              <View style={styles.featuredStamp}>
                <Text style={styles.featuredStampText}>SerendiGO</Text>
              </View>
              <Text style={styles.featuredTitle} numberOfLines={2}>{arc.title}</Text>
              <Text style={styles.featuredMeta}>
                {arc.chapters.length} {arc.chapters.length === 1 ? 'chapter' : 'chapters'}
              </Text>
              <Pressable style={[styles.featuredCta, { backgroundColor: worldColor }]} onPress={onStart}>
                <Text style={styles.featuredCtaText}>Start journey →</Text>
              </Pressable>
            </LinearGradient>
          </ImageBackground>
        ) : (
          <LinearGradient
            colors={[worldColor + 'DD', worldColor + '99', '#0D1321']}
            start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
            style={{ flex: 1 }}
          >
            <View style={[styles.featuredGrad, { justifyContent: 'center', alignItems: 'center' }]}>
              <Text style={{ fontSize: 72, marginBottom: spacing.xl }}>{WORLD_EMOJI[arc.worldType]}</Text>
            </View>
            <View style={[styles.featuredGrad, { position: 'absolute', bottom: 0, left: 0, right: 0 }]}>
              <View style={styles.featuredTopRow}>
                <View style={styles.featuredProvince}>
                  <MapPin size={10} color="rgba(255,255,255,0.75)" />
                  <Text style={styles.featuredProvinceText}>{province}</Text>
                </View>
              </View>
              <View style={styles.featuredStamp}>
                <Text style={styles.featuredStampText}>SerendiGO</Text>
              </View>
              <Text style={styles.featuredTitle} numberOfLines={2}>{arc.title}</Text>
              <Text style={styles.featuredMeta}>{arc.chapters.length} chapters</Text>
              <Pressable style={[styles.featuredCta, { backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }]} onPress={onStart}>
                <Text style={styles.featuredCtaText}>Start journey →</Text>
              </Pressable>
            </View>
          </LinearGradient>
        )}
      </Pressable>
    </View>
  )
}

// ─── Film card ─────────────────────────────────────────────────────────────
function FilmCard({ arc, styles, colors }: { arc: ArcPin; styles: ReturnType<typeof makeStyles>; colors: AppColors }) {
  const worldColor = WORLD_COLORS[arc.worldType] ?? colors.primary

  return (
    <Pressable style={styles.filmCard} onPress={() => router.push(`/arc/${arc.id}` as never)}>
      {arc.coverImage ? (
        <ImageBackground source={{ uri: arc.coverImage }} style={{ flex: 1 }} resizeMode="cover">
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.82)']}
            style={styles.filmGrad}
          >
            <View style={styles.filmStampMark}>
              <Text style={{ fontSize: 18 }}>{WORLD_EMOJI[arc.worldType]}</Text>
            </View>
            <View style={[styles.filmWorldPill, { backgroundColor: worldColor }]}>
              <Text style={styles.filmWorldText}>{arc.worldType}</Text>
            </View>
            <Text style={styles.filmTitle} numberOfLines={2}>{arc.title}</Text>
            <Text style={styles.filmMeta}>{arc.chapters.length} chapters · {arc.province.replace(/_/g, ' ')}</Text>
          </LinearGradient>
        </ImageBackground>
      ) : (
        <LinearGradient colors={[worldColor + 'EE', worldColor + '77']} style={{ flex: 1 }}>
          <View style={styles.filmStampMark}>
            <Text style={{ fontSize: 18 }}>{WORLD_EMOJI[arc.worldType]}</Text>
          </View>
          <View style={styles.filmEmojiBg}>
            <Text style={styles.filmEmoji}>{WORLD_EMOJI[arc.worldType]}</Text>
          </View>
          <View style={styles.filmGrad}>
            <View style={[styles.filmWorldPill, { backgroundColor: 'rgba(0,0,0,0.35)' }]}>
              <Text style={styles.filmWorldText}>{arc.worldType}</Text>
            </View>
            <Text style={styles.filmTitle} numberOfLines={2}>{arc.title}</Text>
            <Text style={styles.filmMeta}>{arc.chapters.length} chapters</Text>
          </View>
        </LinearGradient>
      )}
    </Pressable>
  )
}
