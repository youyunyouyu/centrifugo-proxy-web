import { api } from './client'
import type { Healthz, HandlersInfo, Route, RoutesList, StatusInfo } from './types'

export function getHealthz(): Promise<Healthz> {
  return api.get<Healthz>('/healthz')
}

export function getStatus(): Promise<StatusInfo> {
  return api.get<StatusInfo>('/status')
}

export function getHandlers(): Promise<HandlersInfo> {
  return api.get<HandlersInfo>('/status/handlers')
}

export function listRoutes(): Promise<RoutesList> {
  return api.get<RoutesList>('/api/admin/routes')
}

export function createRoute(route: Route): Promise<Route> {
  return api.post<Route>('/api/admin/routes', route)
}

export function updateRoute(route: Route): Promise<Route> {
  return api.put<Route>('/api/admin/routes', route)
}

export function deleteRoute(name: string): Promise<{ name: string; status: string }> {
  return api.delete(`/api/admin/routes?name=${encodeURIComponent(name)}`)
}
