import { create } from 'zustand'

// Only the active camera session may supply a file for upload. Never read a file URI from a deep link.
export type Photo = { uri: string; userId: string; arcId: string; chapterId: string; capturedAt: number }
export const usePhoto = create<{ draft?: Photo; setDraft: (photo?: Photo) => void }>((set) => ({
  setDraft: (draft) => set({ draft }),
}))
