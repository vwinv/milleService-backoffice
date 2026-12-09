<template>
  <div class="space-y-5">
    <AdminClientsEntreprisesTabs />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Entreprises
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">clientes</span>
        </h1>
      </div>
      <NuxtLink
        to="/admin/souscriptions-entreprises"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
      >
        <span class="text-lg leading-none">+</span>
        Ajouter une entreprise
      </NuxtLink>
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
          placeholder="Rechercher une entreprise..."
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

    <p v-if="errorMsg" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ errorMsg }}
    </p>

    <section class="admin-table-card">
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Entreprise</th>
              <th>Secteur</th>
              <th>Offre</th>
              <th>Demandes ce mois</th>
              <th>Reste à payer</th>
              <th>Client depuis</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!filteredItems.length" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune entreprise.</td>
            </tr>
            <tr v-for="(row, index) in filteredItems" :key="row.id">
              <td>
                <div class="flex items-center gap-3">
                  <span
                    class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index) }"
                  >
                    {{ initials(row.nom) }}
                  </span>
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-[#020B51]">{{ row.nom }}</p>
                    <p class="truncate text-[12px] text-[#8B8EA3]">{{ row.representant || row.email }}</p>
                  </div>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ row.secteur || '—' }}</td>
              <td>
                <span class="inline-flex items-center gap-1.5 font-medium text-[#020B51]">
                  <svg class="h-4 w-4 text-[#5B6180]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15l.75 18H3.75L4.5 3Zm4.5 4.5v3m3-3v3m3-3v3M9 21v-4.5h6V21" />
                  </svg>
                  {{ row.offre?.name || '—' }}
                </span>
              </td>
              <td class="font-semibold text-[#020B51]">
                {{ row.demandesCeMois }}
                <template v-if="row.quotaMax != null"> / {{ row.quotaMax }}</template>
              </td>
              <td
                class="font-bold"
                :class="row.resteAPayer > 0 ? 'text-[#E11D48]' : 'text-[#020B51]'"
              >
                {{ formatMoney(row.resteAPayer) }}
              </td>
              <td class="text-[#5B6180]">{{ formatDate(row.createdAt) }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="statutClass(row.statut)"
                >
                  <i class="h-2 w-2 rounded-full" :class="statutDot(row.statut)" aria-hidden="true" />
                  {{ row.statut }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/clients/entreprises/${row.id}`"
                  title="Voir le détail"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type EntrepriseRow = {
  id: string
  nom: string
  slug: string
  email: string
  secteur: string
  telephone: string
  representant: string
  actif: boolean
  servicesSuspended: boolean
  statut: 'Actif' | 'Suspendu' | 'Désactivé'
  offre: { name?: string } | null
  demandesCeMois: number
  quotaMax: number | null
  resteAPayer: number
  createdAt: string
}

type StatutFilter = 'all' | 'Actif' | 'Suspendu' | 'Désactivé'

const items = ref<EntrepriseRow[]>([])
const loading = ref(true)
const errorMsg = ref('')
const statutFilter = ref<StatutFilter>('all')
const localSearch = ref('')

const AVATAR_COLORS = ['#D8F3E7', '#DDE7FF', '#FFE8C7', '#F3E0FF', '#FFE0E8', '#E4F0FF']

const stats = computed(() => ({
  total: items.value.length,
  actifs: items.value.filter((i) => i.statut === 'Actif').length,
  suspendues: items.value.filter((i) => i.statut === 'Suspendu').length,
  desactivees: items.value.filter((i) => i.statut === 'Désactivé').length,
}))

const filters = computed(() => [
  { key: 'all' as const, label: 'Toutes', count: stats.value.total },
  { key: 'Actif' as const, label: 'Actives', count: stats.value.actifs },
  { key: 'Suspendu' as const, label: 'Suspendues', count: stats.value.suspendues },
  { key: 'Désactivé' as const, label: 'Désactivées', count: stats.value.desactivees },
])

const filteredItems = computed(() => {
  const q = localSearch.value.trim().toLowerCase()
  return items.value.filter((row) => {
    if (statutFilter.value !== 'all' && row.statut !== statutFilter.value) return false
    if (!q) return true
    return [row.nom, row.email, row.secteur, row.representant, row.offre?.name]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))
  })
})

function unwrap(response: unknown): { items?: EntrepriseRow[] } {
  if (!response || typeof response !== 'object') return {}
  const record = response as Record<string, unknown>
  const inner =
    record.data && typeof record.data === 'object' && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : record
  return {
    items: Array.isArray(inner.items) ? (inner.items as EntrepriseRow[]) : [],
  }
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const response = await fetchAdminApi<unknown>('/admin/entreprises-comptes')
    const payload = unwrap(response)
    items.value = (payload.items ?? []).map((row) => {
      let statut: EntrepriseRow['statut'] = 'Actif'
      if (!row.actif) statut = 'Désactivé'
      else if (row.servicesSuspended || row.statut === 'Suspendu') statut = 'Suspendu'
      else if (row.statut === 'Désactivé') statut = 'Désactivé'
      return {
        ...row,
        demandesCeMois: Number(row.demandesCeMois ?? 0),
        quotaMax: row.quotaMax ?? null,
        resteAPayer: Number(row.resteAPayer ?? 0),
        statut,
      }
    })
  } catch (error) {
    console.error(error)
    errorMsg.value = 'Impossible de charger les entreprises.'
    items.value = []
  } finally {
    loading.value = false
  }
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

function avatarColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR')
}

function formatMoney(value: number) {
  return `${new Intl.NumberFormat('fr-FR').format(Math.round(value || 0))} F`
}

function statutClass(statut: string) {
  if (statut === 'Actif') return 'bg-[#E7F7EE] text-[#127A45]'
  if (statut === 'Suspendu') return 'bg-[#FFF1E0] text-[#C45C12]'
  return 'bg-[#EEF0F4] text-[#5B6180]'
}

function statutDot(statut: string) {
  if (statut === 'Actif') return 'bg-[#22A35A]'
  if (statut === 'Suspendu') return 'bg-[#E67E22]'
  return 'bg-[#8B8EA3]'
}

onMounted(load)

useHead({ title: 'Entreprises clientes' })
</script>
