import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import type { User } from "@/types"
import { DEMO_CREDENTIALS, DEMO_USER } from "@/lib/mock-data"

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = "taskflow.user"
const AUTH_DELAY = 500

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        setUser(JSON.parse(raw) as User)
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    await delay(AUTH_DELAY)
    const normalized = email.trim().toLowerCase()
    const matchesDemo =
      normalized === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password
    // Demo-friendly: accept any credentials with a valid-looking email and min password length,
    // but prefer the demo account identity when used.
    if (!matchesDemo) {
      if (!normalized.includes("@") || password.length < 8) {
        throw new Error("Invalid email or password.")
      }
    }
    const nextUser: User = matchesDemo
      ? DEMO_USER
      : { id: "u-local", name: email.split("@")[0] || "User", email: normalized }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }

  const register = async (name: string, email: string, _password: string) => {
    await delay(AUTH_DELAY)
    const normalized = email.trim().toLowerCase()
    const nextUser: User = {
      id: "u-local",
      name: name.trim(),
      email: normalized,
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout }),
    [user, isLoading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
