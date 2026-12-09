function resolveApiBases(config: ReturnType<typeof useRuntimeConfig>): string[] {
  const configured = String(config.public.apiBase ?? '').trim()
  if (!configured) {
    return import.meta.dev
      ? ['http://127.0.0.1:3001', 'http://localhost:3001']
      : ['https://milleservice-backend-aacp.onrender.com']
  }
  if (configured.startsWith('https://')) return [configured]
  return [configured, 'http://127.0.0.1:3001', 'http://localhost:3001']
}

export function useSuperviseurApi() {
  const config = useRuntimeConfig()

  function unwrapApiData<T>(payload: unknown): T {
    if (
      payload &&
      typeof payload === 'object' &&
      'data' in payload &&
      (payload as { data: unknown }).data !== undefined
    ) {
      return (payload as { data: T }).data
    }
    return payload as T
  }

  async function fetchSuperviseurApi<T>(
    path: string,
    options?: {
      method?: 'GET' | 'POST' | 'PATCH'
      body?: unknown
      token?: string | null
      headers?: Record<string, string>
    },
  ): Promise<T> {
    const bases = resolveApiBases(config)
    let lastError: unknown = null
    for (const base of bases) {
      try {
        const headers: Record<string, string> = { ...(options?.headers || {}) }
        const token = options?.token ?? getSuperviseurAccessToken()
        if (token) {
          headers.Authorization = `Bearer ${token}`
        }
        const raw = await $fetch<unknown>(path, {
          baseURL: base,
          method: options?.method ?? 'GET',
          body: options?.body,
          headers: Object.keys(headers).length ? headers : undefined,
        })
        return unwrapApiData<T>(raw)
      } catch (error) {
        lastError = error
        const status = Number(
          (error as { statusCode?: number; status?: number })?.statusCode ??
            (error as { status?: number })?.status ??
            0,
        )
        if (status === 401 && import.meta.client) {
          clearSuperviseurSession()
          if (!path.includes('/auth/login')) {
            window.location.assign('/espace-superviseur/login')
          }
        }
        if (status >= 400 && status < 500) break
      }
    }
    throw lastError ?? new Error('API superviseur indisponible')
  }

  return { fetchSuperviseurApi }
}
