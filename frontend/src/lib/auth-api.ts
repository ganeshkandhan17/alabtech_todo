import axios from "axios"
import { http } from "./axiosInstance"

interface AuthUser {
  name: string
  email: string
}

interface AuthResponse {
  user: AuthUser
  token: string
}

interface AuthErrorData {
  message?: string
  errors?: Array<{ field?: string; message: string }>
}

export async function registerRequest(values: {
  name: string
  email: string
  password: string
  confirmPassword: string
}): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>("/api/auth/register", values)
  return data
}

export async function loginRequest(values: {
  email: string
  password: string
}): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>("/api/auth/login", values)
  return data
}

export async function verifyAuthToken(): Promise<AuthUser> {
  const { data } = await http.get<{ user: AuthUser }>("/api/auth/verify")
  return data.user
}

export function getAuthError(error: unknown, fallback: string): AuthErrorData {
  if (axios.isAxiosError<AuthErrorData>(error)) {
    const data = error.response?.data
    if (data?.errors?.length) return data
    if (data?.message) return { message: data.message }
  }
  return { message: fallback }
}
