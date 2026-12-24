// Mirror of centrifugo-proxy's internal/router.Route structure, 1:1 JSON compatibility.

export interface Match {
  type: 'exact' | 'prefix' | 'template' | 'regex'
  pattern: string
}

export interface Target {
  subject: string
}

export interface Route {
  name: string
  enabled?: boolean
  source?: string
  priority?: number
  match: Match
  target: Target
  continue_on_match?: boolean
}

// Generic API envelope — all Admin endpoints return this.
export interface ApiResponse<T> {
  ok: boolean
  data?: T
  error?: { code: number; message: string }
}

// Shapes we know from centrifugo-proxy's Admin API.
export interface StatusInfo {
  version: string
  service: string
  grpc_address: string
  admin_address: string
  nats_enabled: boolean
  registered_handlers: string[]
}

export interface HandlersInfo {
  count: number
  names: string[]
}

export interface RoutesList {
  count: number
  routes: Route[]
}

export interface Healthz {
  status: 'ok'
}
