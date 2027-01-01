import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react"
import { useCookies } from "react-cookie"
import type { User } from "@/types"
import axios from "@/lib/axiosInstance"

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
  const loggedInCookieKey = import.meta.env.VITE_IS_LOGGED_IN_KEY as string
  const [, , removeCookie] = useCookies([loggedInCookieKey])

  const logout = () => {
    removeCookie(loggedInCookieKey, { path: "/" })
    axios
      .post("/api/auth/logout")
      .catch(() => undefined)
      .finally(() => {
        setUser(null)
        setIsLoading(false)
      })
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
