<template>
  <div class="space-y-5">
    <AdminPrestationsTabs />

    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Prestations
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">entreprises</span>
        </h1>
      </div>
    </div>

    <p v-if="errorMsg" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ errorMsg }}
    </p>

    <section class="admin-table-card px-[18px] pt-[18px]">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="f in statusFilters"
          :key="f.key"
          type="button"
          class="admin-filter-pill"
          :class="statutFilter === f.key ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="statutFilter = f.key"
        >
          {{ f.label }} · {{ countFor(f.key) }}
        </button>
      </div>

      <div class="mt-3.5 flex flex-wrap items-end gap-2.5 border-t border-[#EEF0F6] pt-3.5">
        <label class="min-w-[220px] flex-1">
          <span class="mb-1.5 block text-[12px] font-semibold text-[#5B6180]">Rechercher</span>
          <span class="relative block">
            <svg
              class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5B6180]"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
            >
              <circle cx="11" cy="11" r="7" />
              <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
            </svg>
            <input
              v-model="search"
              type="search"
              placeholder="N°, prestation, site, entreprise..."
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white pl-10 pr-3.5 text-[13px] text-[#020B51] outline-none placeholder:text-[#9AA1B8] focus:border-[#020B51]"
            >
          </span>
        </label>

        <label class="w-full sm:w-[180px]">
          <span class="mb-1.5 block text-[12px] font-semibold text-[#5B6180]">Entreprise</span>
          <select
            v-model="entrepriseFilter"
            class="h-11 w-full appearance-none rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-[13px] text-[#020B51] outline-none focus:border-[#020B51]"
          >
            <option value="">Toutes</option>
            <option v-for="name in entrepriseOptions" :key="name" :value="name">{{ name }}</option>
          </select>
        </label>

        <label class="w-full sm:w-[180px]">
          <span class="mb-1.5 block text-[12px] font-semibold text-[#5B6180]">Superviseur</span>
          <select
            v-model="superviseurFilter"
            class="h-11 w-full appearance-none rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-[13px] text-[#020B51] outline-none focus:border-[#020B51]"
          >
            <option value="">Tous</option>
            <option value="__unassigned__">À affecter</option>
            <option v-for="name in superviseurOptions" :key="name" :value="name">{{ name }}</option>
          </select>
        </label>

        <label class="w-full sm:w-[180px]">
          <span class="mb-1.5 block text-[12px] font-semibold text-[#5B6180]">Mois de création</span>
          <select
            v-model="moisFilter"
            class="h-11 w-full appearance-none rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-[13px] text-[#020B51] outline-none focus:border-[#020B51]"
          >
            <option value="">Tous les mois</option>
            <option v-for="m in moisOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
        </label>
      </div>

      <div class="admin-table-wrap mt-3.5 -mx-[18px] border-t border-[#EEF0F6]">
        <table class="admin-table min-w-[980px]">
          <thead>
            <tr>
              <th>N°</th>
              <th>Entreprise</th>
              <th>Prestation</th>
              <th>Site</th>
              <th>Superviseur</th>
              <th>Prestataire</th>
              <th>Créée le</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!filteredItems.length" class="admin-table-empty">
              <td colspan="8" class="px-5 py-10 text-center text-[#8B8EA3]">Aucune prestation.</td>
            </tr>
            <tr v-for="row in filteredItems" :key="row.id">
              <td class="font-semibold tabular-nums text-[#5B6180]">{{ demandeRef(row.id) }}</td>
              <td class="font-semibold text-[#020B51]">{{ row.entrepriseNom }}</td>
              <td>
                <span class="inline-flex items-center gap-3">
                  <span
                    class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-lg"
                    :class="prestationIconBg(row.serviceType || row.titre)"
                  >
                    {{ prestationEmoji(row.serviceType || row.titre) }}
                  </span>
                  <span class="font-semibold text-[#020B51]">{{ row.serviceType || row.titre }}</span>
                </span>
              </td>
              <td class="text-[#5B6180]">{{ row.siteNom || '—' }}</td>
              <td>
                <span
                  v-if="row.superviseurNom"
                  class="font-semibold text-[#020B51]"
                >
                  {{ row.superviseurNom }}
                </span>
                <span
                  v-else
                  class="font-semibold text-[#C9A227]"
                >
                  À affecter
                </span>
              </td>
              <td class="font-semibold text-[#020B51]">
                {{ row.prestataireNom || '—' }}
              </td>
              <td class="whitespace-nowrap text-[#5B6180]">{{ formatDate(row.createdAt) }}</td>
              <td class="admin-table-action">
                <AdminViewButton
                  :to="`/admin/prestations/entreprises/${row.id}`"
                  :title="`Voir ${demandeRef(row.id)}`"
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

type Row = {
  id: string
  titre: string
  serviceType: string
  siteNom: string | null
  statut: string
  createdAt: string
  entrepriseNom: string
  superviseurNom?: string | null
  prestataireNom?: string | null
}

const items = ref<Row[]>([])
const loading = ref(true)
const errorMsg = ref('')
const search = ref('')
const statutFilter = ref('')
const entrepriseFilter = ref('')
const superviseurFilter = ref('')
const moisFilter = ref('')
const statusFilters = [
  { key: '', label: 'Toutes' },
  { key: 'EN_ATTENTE', label: 'En attente' },
  { key: 'EN_COURS', label: 'En cours' },
  { key: 'TERMINEE', label: 'Terminées' },
  { key: 'ANNULEE', label: 'Annulées' },
]

const entrepriseOptions = computed(() =>
  [...new Set(items.value.map((r) => r.entrepriseNom).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'fr'),
  ),
)

const superviseurOptions = computed(() =>
  [...new Set(items.value.map((r) => r.superviseurNom).filter((n): n is string => Boolean(n)))].sort(
    (a, b) => a.localeCompare(b, 'fr'),
  ),
)

const moisOptions = computed(() => {
  const map = new Map<string, string>()
  for (const row of items.value) {
    const d = new Date(row.createdAt)
    if (Number.isNaN(d.getTime())) continue
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    map.set(key, label.charAt(0).toUpperCase() + label.slice(1))
  }
  return [...map.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([value, label]) => ({ value, label }))
})

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((row) => {
    if (statutFilter.value && row.statut !== statutFilter.value) return false
    if (entrepriseFilter.value && row.entrepriseNom !== entrepriseFilter.value) return false
    if (superviseurFilter.value === '__unassigned__') {
      if (row.superviseurNom) return false
    } else if (superviseurFilter.value && row.superviseurNom !== superviseurFilter.value) {
      return false
    }
    if (moisFilter.value) {
      const d = new Date(row.createdAt)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      if (key !== moisFilter.value) return false
    }
    if (!q) return true
    const hay = [
      demandeRef(row.id),
      row.entrepriseNom,
      row.titre,
      row.serviceType,
      row.siteNom ?? '',
      row.superviseurNom ?? '',
      row.prestataireNom ?? '',
    ]
      .join(' ')
      .toLowerCase()
    return hay.includes(q)
  })
})

function countFor(key: string) {
  if (!key) return items.value.length
  return items.value.filter((r) => r.statut === key).length
}

function demandeRef(id: string) {
  const tail = id.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0000'
  return `DEM-${tail}`
}

function formatDate(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function prestationEmoji(label: string) {
  const s = label.toLowerCase()
  if (s.includes('vidéo') || s.includes('video') || s.includes('surveill')) return '📷'
  if (s.includes('jardin')) return '🌿'
  if (s.includes('ménage') || s.includes('menage') || s.includes('nettoyage')) return '🧴'
  if (s.includes('plomb')) return '🔧'
  if (s.includes('électric') || s.includes('electric')) return '💡'
  if (s.includes('sécur') || s.includes('secur')) return '🛡️'
  if (s.includes('technicien') || s.includes('chr')) return '🧰'
  if (s.includes('clim')) return '❄️'
  return '🧰'
}

function prestationIconBg(label: string) {
  const s = label.toLowerCase()
  if (s.includes('vidéo') || s.includes('video') || s.includes('surveill')) return 'bg-[#EEF2FF]'
  if (s.includes('ménage') || s.includes('menage') || s.includes('nettoyage')) return 'bg-[#FFF4E5]'
  if (s.includes('technicien') || s.includes('chr')) return 'bg-[#E8F7EE]'
  if (s.includes('plomb')) return 'bg-[#E8F4FF]'
  if (s.includes('électric') || s.includes('electric')) return 'bg-[#FFF8E0]'
  return 'bg-[#F3F5FC]'
}

function unwrapItems(response: unknown): Row[] {
  if (!response || typeof response !== 'object') return []
  const r = response as { items?: Row[]; data?: { items?: Row[] } }
  return r.items ?? r.data?.items ?? []
}

async function load() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await fetchAdminApi<unknown>('/admin/entreprises-demandes')
    items.value = unwrapItems(res)
  } catch {
    errorMsg.value = 'Chargement impossible.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void load()
})

useHead({
  title: 'Prestations entreprises',
})
</script>
