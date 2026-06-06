import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

type AuthStore = {
  token: string|null
  userId: string|null
  accountId: string|null
  country: string|null
  language: string|null
  resultUnit: string
  setCountry: (value: string) => void
  setLanguage: (value: string) => void
  setResultUnit: (value: string) => void
  login: (token: string, userId: string, accountId: string, country: string, language: string) => void
  logout: () => void
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      accountId: null,
      country: null,
      language: null,
      resultUnit: 'mg/dL',
      login: (token, userId, accountId, country, language) => set(() => ({ token, userId, accountId, country, language })),
      logout: () => set(() => ({ token: null, userId: null, accountId: null })),
      setCountry: (value) => set(() => ({ country: value })),
      setLanguage: (value) => set(() => ({ language: value })),
      setResultUnit: (value) => set(() => ({ resultUnit: value })),
    }), {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
    },
  )
)


export {
  useAuthStore
}
