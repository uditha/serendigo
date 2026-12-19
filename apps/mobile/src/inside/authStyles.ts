import { StyleSheet } from 'react-native'
import { font, ink, lime, s } from './ui'

export const authStyles = StyleSheet.create({
  hero: { overflow: 'hidden', backgroundColor: ink },
  sheet: {
    flexGrow: 1,
    marginTop: -33,
    borderTopLeftRadius: 33,
    borderTopRightRadius: 33,
    backgroundColor: 'white',
    padding: 24,
  },
  sub: { ...s.meta, fontSize: 14, marginTop: 6, marginBottom: 20 },
  input: { flex: 1, color: ink, fontFamily: font.body, fontSize: 16, paddingVertical: 14 },
  field: {
    ...s.row,
    backgroundColor: '#F5F6F3',
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
    minHeight: 56,
    gap: 12,
  },
  focused: { backgroundColor: 'white', borderColor: ink },
  eye: { width: 44, minHeight: 48, marginRight: -11, alignItems: 'center', justifyContent: 'center' },
  error: { ...s.label, color: '#A32B21', lineHeight: 20 },
  google: {
    ...s.row,
    justifyContent: 'center',
    gap: 12,
    minHeight: 55,
    borderWidth: 1,
    borderColor: '#D6DAD7',
    borderRadius: 32,
  },
  foot: { ...s.row, justifyContent: 'center', flexWrap: 'wrap', marginTop: 10, minHeight: 44 },
  link: { ...s.label, borderBottomWidth: 2, borderBottomColor: lime, paddingBottom: 1 },
})
