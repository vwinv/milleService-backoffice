<template>
  <div class="space-y-5">
    <AdminPrestationsTabs />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Prestations
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">particuliers</span>
        </h1>
      </div>
    </div>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="admin-filter-pill"
          :class="statutFilter === f.key ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="statutFilter = f.key"
        >
          {{ f.label }} · {{ f.count }}
        </button>
      </div>
      <label class="relative block w-full max-w-md">
        <input
          v-model="localSearch"
          type="search"
          placeholder="Rechercher une prestation..."
          class="h-11 w-full rounded-full border border-[#E4E6F0] bg-white pl-11 pr-4 text-sm text-[#020B51] outline-none placeholder:text-[#8B8EA3] focus:border-[#020B51]/30"
        >
        <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8B8EA3]">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="m20 20-3.5-3.5" />
          </svg>
        </span>
      </label>
    </div>

    <div
      v-if="loadError"
      class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
    >
      {{ loadError }}
    </div>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Client</th>
              <th>Prestataire</th>
              <th>Service</th>
              <th>Type / tâche</th>
              <th>Statut</th>
              <th class="text-right">Prix</th>
              <th class="text-right">Commission MS</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="9" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="9" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucune prestation pour ce filtre.
              </td>
            </tr>
            <tr
              v-for="row in pageItems"
              v-else
              :key="row.id"
            >
              <td class="whitespace-nowrap text-[#5B6180]">
                {{ formatDate(row.createdAt) }}
              </td>
              <td>
                <div class="font-semibold text-[#020B51]">{{ row.particulier.nomComplet }}</div>
                <div v-if="row.particulier.telephone" class="text-[12px] text-[#8B8EA3]">
                  {{ row.particulier.telephone }}
                </div>
              </td>
              <td>
                <div class="font-semibold text-[#020B51]">{{ row.prestataire.nom }}</div>
                <div v-if="row.prestataire.telephone" class="text-[12px] text-[#8B8EA3]">
                  {{ row.prestataire.telephone }}
                </div>
              </td>
              <td class="max-w-[10rem] truncate text-[#5B6180]" :title="row.serviceLibelle ?? ''">
                {{ row.serviceLibelle ?? '—' }}
              </td>
              <td class="max-w-[12rem] text-[#5B6180]">
                <span class="line-clamp-2">{{ row.typeDeTache ?? '—' }}</span>
              </td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="badgeClass(row.statut)"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="dotClass(row.statut)"
                    aria-hidden="true"
                  />
                  {{ row.statutLabel }}
                </span>
              </td>
              <td class="whitespace-nowrap text-right font-semibold text-[#020B51]">
                {{ row.prix != null ? `${formatInt(row.prix)} FCFA` : '—' }}
              </td>
              <td class="whitespace-nowrap text-right font-semibold text-[#3448C5]">
                {{ row.commissionMilleServices != null ? `${formatInt(row.commissionMilleServices)} FCFA` : '—' }}
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/prestations/${row.id}`"
                  title="Voir la prestation"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <AdminListPagination
        :page="page"
        :total-pages="totalPages"
        :total="listTotal"
        :page-size="pageSize"
        @update:page="goToPage"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
})

useHead({ title: 'Prestations particuliers' })

const { fetchAdminApi } = useAdminFetch()


interface DemandeStats {
  total: number
  enAttente: number
  acceptee: number
  enCours: number
  terminee: number
  payee: number
  refusee: number
  annulee: number
}

interface DemandeItem {
  id: string
  statut: string
  statutLabel: string
  typeDeTache: string | null
  prix: number | null
  commissionMilleServices: number | null
  createdAt: string
  serviceLibelle: string | null
  particulier: { nomComplet: string; telephone: string | null }
  prestataire: { nom: string; telephone: string | null }
}

const emptyStats = (): DemandeStats => ({
  total: 0,
  enAttente: 0,
  acceptee: 0,
  enCours: 0,
  terminee: 0,
  payee: 0,
  refusee: 0,
  annulee: 0,
})

const stats = ref<DemandeStats>(emptyStats())

const items = ref<DemandeItem[]>([])
const loading = ref(true)
const loadError = ref<string | null>(null)
const statutFilter = ref('')
const localSearch = ref('')

const filteredByStatut = computed(() => {
  const q = localSearch.value.trim().toLowerCase()
  return items.value.filter((r) => {
    if (statutFilter.value && r.statut !== statutFilter.value) return false
    if (!q) return true
    return [
      r.particulier?.nomComplet,
      r.particulier?.telephone,
      r.prestataire?.nom,
      r.prestataire?.telephone,
      r.serviceLibelle,
      r.typeDeTache,
      r.statutLabel,
    ]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))
  })
})

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(filteredByStatut)

watch([statutFilter, localSearch], () => {
  page.value = 1
})

const statutOptions = [
  { value: 'EN_ATTENTE', label: 'En attente', statKey: 'enAttente' as const },
  { value: 'ACCEPTEE', label: 'Acceptées', statKey: 'acceptee' as const },
  { value: 'EN_COURS', label: 'En cours', statKey: 'enCours' as const },
  { value: 'TERMINEE', label: 'Terminées', statKey: 'terminee' as const },
  { value: 'PAYEE', label: 'Payées', statKey: 'payee' as const },
  { value: 'REFUSEE', label: 'Refusées', statKey: 'refusee' as const },
  { value: 'ANNULEE', label: 'Annulées', statKey: 'annulee' as const },
]

const filters = computed(() => [
  { key: '', label: 'Toutes', count: stats.value.total },
  ...statutOptions.map((o) => ({
    key: o.value,
    label: o.label,
    count: stats.value[o.statKey] ?? 0,
  })),
])

function formatInt(n: number) {
  return new Intl.NumberFormat('fr-FR').format(n)
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso)
    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(d)
  } catch {
    return iso
  }
}

/** Réponse brute ou enveloppée `{ data: { stats, items, total } }` (intercepteur Nest). */
function unwrapDemandesResponse(response: unknown): {
  stats: DemandeStats
  total: number
  items: DemandeItem[]
} {
  if (!response || typeof response !== 'object') {
    return { stats: emptyStats(), total: 0, items: [] }
  }
  const r = response as Record<string, unknown>
  const inner = r.data
  if (
    inner &&
    typeof inner === 'object' &&
    !Array.isArray(inner) &&
    ('items' in inner || 'stats' in inner)
  ) {
    const p = inner as Record<string, unknown>
    return {
      stats: (p.stats as DemandeStats) ?? emptyStats(),
      total: Number(p.total ?? 0),
      items: (p.items as DemandeItem[]) ?? [],
    }
  }
  if ('stats' in r && 'items' in r) {
    const p = r as Record<string, unknown>
    return {
      stats: (p.stats as DemandeStats) ?? emptyStats(),
      total: Number(p.total ?? 0),
      items: (p.items as DemandeItem[]) ?? [],
    }
  }
  return { stats: emptyStats(), total: 0, items: [] }
}

function badgeClass(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'bg-[#FFF3DC] text-[#9A6200]'
    case 'ACCEPTEE':
      return 'bg-[#E4F0FF] text-[#1F5FBF]'
    case 'EN_COURS':
      return 'bg-[#E8EAFF] text-[#3B46C4]'
    case 'TERMINEE':
      return 'bg-[#E7F7EE] text-[#127A45]'
    case 'PAYEE':
      return 'bg-[#020B51]/10 text-[#020B51]'
    case 'REFUSEE':
      return 'bg-[#FFF1F1] text-rose-600'
    case 'ANNULEE':
      return 'bg-[#EEF0F4] text-[#5B6180]'
    default:
      return 'bg-[#EEF0F4] text-[#5B6180]'
  }
}

function dotClass(statut: string) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'bg-[#F5A524]'
    case 'ACCEPTEE':
      return 'bg-[#2F80ED]'
    case 'EN_COURS':
      return 'bg-[#5B63E6]'
    case 'TERMINEE':
      return 'bg-[#22A35A]'
    case 'PAYEE':
      return 'bg-[#020B51]'
    case 'REFUSEE':
      return 'bg-rose-500'
    default:
      return 'bg-[#8B8EA3]'
  }
}

async function load() {
  loading.value = true
  loadError.value = null
  try {
    const raw = await fetchAdminApi<unknown>('/admin/demandes-mille-services', {
      query: { limit: 1000, offset: 0 },
    })
    const res = unwrapDemandesResponse(raw)
    stats.value = res.stats
    items.value = res.items ?? []
  } catch (e: unknown) {
    const msg = e && typeof e === 'object' && 'message' in e ? String((e as Error).message) : 'Erreur de chargement'
    loadError.value = msg
    items.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void load()
})
</script>
