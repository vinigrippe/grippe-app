import { create } from 'zustand'

interface UiState {
  ready: boolean
  panelOpen: boolean
  /** Increments each time something asks the character to smile. */
  cheers: number
  setReady: () => void
  openPanel: () => void
  closePanel: () => void
  cheer: () => void
}

export const useUi = create<UiState>()((set) => ({
  ready: false,
  panelOpen: false,
  cheers: 0,
  setReady: () => set({ ready: true }),
  openPanel: () => set({ panelOpen: true }),
  closePanel: () => set({ panelOpen: false }),
  cheer: () => set((s) => ({ cheers: s.cheers + 1 })),
}))
