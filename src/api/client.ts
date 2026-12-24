// Thin fetch wrapper over centrifugo-proxy Admin HTTP API.
// Centralises baseURL resolution, timeouts and the {ok: false} error convention.

import type { ApiResponse } from './types'

const BASE_URL_KEY = 'cp_admin_base_url'
// 默认地址来自环境变量 VITE_API_BASE（见 .env.development / .env.production）：
// 显式配置时按配置值使用，配置为空串表示走相对路径（与页面同域）。
// 未配置时回退历史行为：开发环境走 Vite proxy（相对路径），打包后直连 localhost:9001。
// 用户也可以在 localStorage 里手动存完整地址覆盖默认值。
const ENV_BASE = import.meta.env.VITE_API_BASE
const DEFAULT_BASE = ENV_BASE !== undefined
  ? ENV_BASE.trim().replace(/\/+$/, '')
  : (import.meta.env.DEV ? '' : 'http://localhost:9001')
const TIMEOUT_MS = 10_000

export function getBaseURL(): string {
  if (typeof localStorage === 'undefined') return DEFAULT_BASE
  return localStorage.getItem(BASE_URL_KEY) || DEFAULT_BASE
}

export function setBaseURL(value: string): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(BASE_URL_KEY, value)
}

export function clearBaseURL(): void {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(BASE_URL_KEY)
}

export function defaultBaseURL(): string {
  return DEFAULT_BASE
}

class ApiError extends Error {
  status: number
  code?: number
  constructor(message: string, status: number, code?: number) {
    super(message)
    this.status = status
    this.code = code
  }
}

export { ApiError }

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = getBaseURL()
  const url = `${base}${path}`

  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        ...(init.headers ?? {}),
      },
    })

    const text = await res.text()
    let body: ApiResponse<T>
    try {
      body = JSON.parse(text)
    } catch {
      // Non-JSON response (e.g. plain 500). Surface status + text.
      throw new ApiError(text || `HTTP ${res.status}`, res.status)
    }

    if (!body.ok) {
      throw new ApiError(
        body.error?.message || `HTTP ${res.status}`,
        res.status,
        body.error?.code,
      )
    }
    return (body.data ?? null) as T
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('请求超时', 408)
    }
    if (err instanceof ApiError) throw err
    throw new ApiError(err instanceof Error ? err.message : String(err), 0)
  } finally {
    clearTimeout(t)
  }
}

export const api = {
  get<T>(path: string): Promise<T> {
    return request<T>(path, { method: 'GET' })
  },
  post<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
  },
  put<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
  },
  delete<T>(path: string): Promise<T> {
    return request<T>(path, { method: 'DELETE' })
  },
}
