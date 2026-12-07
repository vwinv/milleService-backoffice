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
    },
  ): Promise<T> {
    const bases = resolveApiBases(config)
    let lastError: unknown = null
    for (const base of bases) {
      try {
        const raw = await $fetch<unknown>(path, {
          baseURL: base,
          method: options?.method ?? 'GET',
          body: options?.body,
          headers: options?.token
            ? { Authorization: `Bearer ${options.token}` }
            : undefined,
        })
        return unwrapApiData<T>(raw)
      } catch (error) {
        lastError = error
      }
    }
    throw lastError ?? new Error('API entreprises indisponible')
  }

  async function fetchOffres(): Promise<OffresEntreprisesResponse> {
    return fetchEntreprisesApi<OffresEntreprisesResponse>('/entreprises/offres')
  }

  return { fetchEntreprisesApi, fetchOffres, resolveApiBases: () => resolveApiBases(config) }
}
