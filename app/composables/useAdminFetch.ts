import {
  clearAdminSession,
  getAdminAccessToken,
} from './useAdminSession'

function isUnauthorized(err: unknown): boolean {
  const e = err as {
    statusCode?: number
    status?: number
    response?: { status?: number }
  }
  return e?.statusCode === 401 || e?.status === 401 || e?.response?.status === 401
}

function shouldRedirectOn401(): boolean {
  if (!import.meta.client) return false
  const path = window.location.pathname
  return path.startsWith('/admin') && path !== '/admin/login'
}

function resolveAdminApiBases(config: ReturnType<typeof useRuntimeConfig>): string[] {
  const configured = String(config.public.apiBase ?? '').trim()
  const localBases = ['http://127.0.0.1:3001', 'http://localhost:3001']
  const prodBase = 'https://milleservice-backend-aacp.onrender.com'

  // Priorité absolue à la config runtime (évite de partir sur Render en local).
  if (configured.startsWith('http://127.0.0.1') || configured.startsWith('http://localhost')) {
    return [...new Set([configured, ...localBases])]
  }
  if (configured.startsWith('https://')) {
    // Prod distante + fallback local si l’API cloud est down.
    return [...new Set([configured, ...localBases])]
  }
  if (!configured) {
    return import.meta.dev ? localBases : [prodBase, ...localBases]
  }
  return [...new Set([configured, ...localBases])]
}

export function useAdminFetch() {
  const config = useRuntimeConfig()
  const apiBases = computed(() => resolveAdminApiBases(config))

  async function fetchAdminApi<T>(
    url: string,
    options?: { query?: Record<string, unknown>; body?: unknown },
    method: 'GET' | 'PATCH' | 'DELETE' | 'POST' = 'GET',
  ): Promise<T> {
    let lastError: unknown = null
    const authToken = getAdminAccessToken()

    const bases = resolveAdminApiBases(config)
    // Écritures : une seule base (évite un PATCH prod timeout → localhost).
    const tryBases = method === 'GET' ? bases : bases.slice(0, 1)
    for (const base of tryBases) {
      try {
        if (import.meta.dev) {
          // eslint-disable-next-line no-console
          console.debug('[admin API]', method, base + url)
        }
        return await $fetch<T>(url, {
          method,
          baseURL: base,
          query: options?.query,
          body: options?.body,
          // Évite un spinner infini si une base (ex. Render) ne répond pas.
          timeout: 12_000,
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
        })
      } catch (error) {
        lastError = error
        if (import.meta.dev) {
          // eslint-disable-next-line no-console
          console.warn('[admin API] échec sur', base, error)
        }
        if (isUnauthorized(error) && shouldRedirectOn401()) {
          clearAdminSession()
          /** Rechargement complet : évite tout résidu de l’UI admin (barre latérale / layout). */
          window.location.assign('/admin/login')
          throw error
        }
        const status = Number(
          (error as { statusCode?: number; status?: number })?.statusCode ??
            (error as { status?: number })?.status ??
            0,
        )
        // Ne pas enchaîner d’autres bases sur une vraie réponse métier (4xx).
        if (status >= 400 && status < 500) break
        // Mutations : jamais de fallback sur une autre API.
        if (method !== 'GET') break
      }
    }
    const hint =
      'Vérifiez que le backend Nest est démarré et que NUXT_PUBLIC_API_BASE pointe vers l’API (CORS_ORIGINS sur le backend).'
    throw lastError ?? new Error(`API admin indisponible. ${hint}`)
  }

  return { fetchAdminApi, apiBases }
}
