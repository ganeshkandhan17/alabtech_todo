import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react"
import type { User } from "@/types"

interface MainContextValue {
  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setIsLoading: (isLoading: boolean) => void
  logout: () => void
}

export const MainContext = createContext<MainContextValue | null>(null)

export function MainContextProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const logout = () => {
    setUser(null)
    setIsLoading(false)
  }

  const value = useMemo(
    () => ({ user, isLoading, setUser, setIsLoading, logout }),
    [user, isLoading],
  )

  return <MainContext.Provider value={value}>{children}</MainContext.Provider>
}

export function useMainContext() {
  const ctx = useContext(MainContext)
  if (!ctx) throw new Error("useMainContext must be used within MainContextProvider")
  return ctx
}
