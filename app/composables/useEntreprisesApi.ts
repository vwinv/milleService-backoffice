export type OffreEntrepriseApi = {
  id: string
  dbId?: string
  code: string
  name: string
  tag: string
  featured: boolean
  price: number | null
  priceLabel: string
  unit: string
  desc: string
  description?: string
  cta: string
  included: string[]
  conditions: string[]
  advantages: string[]
  ordre?: number
  actif?: boolean
}

export type OffresEntreprisesResponse = {
  items: OffreEntrepriseApi[]
  comparaison: Array<{ libelle: string; valeurs: string[] }>
}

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

export function useEntreprisesApi() {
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

  async function fetchEntreprisesApi<T>(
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
        if (options?.token) {
          headers.Authorization = `Bearer ${options.token}`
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
        // Ne pas enchaîner d’autres bases sur une vraie réponse métier (ex. 401 login).
        if (status >= 400 && status < 500) break
      }
    }
    throw lastError ?? new Error('API entreprises indisponible')
  }

  async function uploadDocument(file: File): Promise<{
    url: string
    publicId?: string
    originalName?: string
  }> {
    const form = new FormData()
    form.append('file', file)
    const bases = resolveApiBases(config)
    let lastError: unknown = null
    for (const base of bases) {
      try {
        const raw = await $fetch<unknown>('/documents/upload', {
          baseURL: base,
          method: 'POST',
          body: form,
        })
        return unwrapApiData<{
          url: string
          publicId?: string
          originalName?: string
        }>(raw)
      } catch (error) {
        lastError = error
      }
    }
    throw lastError ?? new Error('Upload document impossible')
  }

  async function fetchOffres(): Promise<OffresEntreprisesResponse> {
    return fetchEntreprisesApi<OffresEntreprisesResponse>('/entreprises/offres')
  }

  return {
    fetchEntreprisesApi,
    fetchOffres,
    uploadDocument,
    resolveApiBases: () => resolveApiBases(config),
  }
}
