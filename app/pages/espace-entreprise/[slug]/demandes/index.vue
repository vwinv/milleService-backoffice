<template>
      <!-- En-tête -->
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-[#DDE3FF] bg-white px-3.5 py-[7px] text-[13px] font-semibold text-[#3448C5] shadow-[0_4px_14px_rgba(2,11,81,.06)]"
        >
          <i class="h-[7px] w-[7px] rounded-full bg-[#FFC000]" aria-hidden="true" />
          Gestion des demandes
        </span>
        <h1 class="mt-2.5 text-[32px] font-bold leading-[1.15] text-[#020B51]">
          Mes <span class="rounded-[14px] bg-[#FFC000] px-[0.22em]">demandes</span>
        </h1>
      </div>
      <NuxtLink
        :to="`/espace-entreprise/${slug}/nouvelle`"
        class="inline-flex h-12 items-center gap-2 rounded-full bg-[#020B51] px-[22px] text-sm font-semibold text-white"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
          <path stroke-linecap="round" d="M12 5v14M5 12h14" />
        </svg>
        Nouvelle demande
      </NuxtLink>
    </div>

    <div class="overflow-hidden rounded-[28px] border border-[#E8EBF5] bg-white px-[18px] pt-[18px]">
      <!-- Onglets statut -->
      <div class="flex flex-wrap gap-2">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="h-9 rounded-full px-3.5 text-[13px] font-semibold transition"
          :class="filtre === f.key
            ? 'bg-[#020B51] text-white shadow-none'
            : 'bg-white text-[#020B51] shadow-[inset_0_0_0_1px_#E6E9F4] hover:bg-[#F7F8FC]'"
          @click="setFiltre(f.key)"
        >
          {{ f.label }} · {{ countFor(f.key) }}
        </button>
      </div>

      <!-- Barre de filtres -->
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
              v-model="q"
              type="search"
              placeholder="N° de demande, prestation, site..."
              class="h-11 w-full rounded-[14px] border border-[#E2E5EF] bg-white pl-10 pr-3.5 text-[13px] outline-none placeholder:text-[#9AA1B8] focus:border-[#020B51]"
            >
          </span>
        </label>

        <label class="w-full sm:w-[200px]">
          <span class="mb-1.5 block text-[12px] font-semibold text-[#5B6180]">Type de prestation</span>
          <select
            v-model="typeFilter"
            class="h-11 w-full appearance-none rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-[13px] outline-none focus:border-[#020B51]"
          >
            <option value="">Tous les types</option>
            <option v-for="t in serviceTypes" :key="t" :value="t">{{ t }}</option>
          </select>
        </label>

        <label class="w-full sm:w-[180px]">
          <span class="mb-1.5 block text-[12px] font-semibold text-[#5B6180]">Date de création</span>
          <select
            v-model="dateFilter"
            class="h-11 w-full appearance-none rounded-[14px] border border-[#E2E5EF] bg-white px-3.5 text-[13px] outline-none focus:border-[#020B51]"
          >
            <option value="">Toutes les dates</option>
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">3 derniers mois</option>
          </select>
        </label>

        <button
          type="button"
          class="inline-flex h-11 items-center rounded-full border-[1.5px] border-[#020B51] px-4 text-[13px] font-semibold text-[#020B51] transition hover:bg-[#F3F5FC]"
          @click="resetFilters"
        >
          Réinitialiser
        </button>
      </div>

      <p v-if="listError" class="py-3 text-sm font-semibold text-[#B42318]">{{ listError }}</p>

      <div class="mt-3.5 -mx-[18px] border-t border-[#EEF0F6]">
        <EspaceEntrepriseLoader
          v-if="loading"
          title="Chargement des demandes…"
          subtitle="Récupération de vos prestations"
        />

        <div v-else-if="!filtered.length" class="px-5 py-14 text-center">
          <b class="text-[#020B51]">Aucune demande ne correspond à vos filtres</b>
          <p class="mt-1.5 text-sm text-[#5B6180]">
            {{ items.length ? 'Modifiez les filtres ou créez une nouvelle demande.' : 'Créez votre première prestation.' }}
          </p>
          <button
            v-if="items.length"
            type="button"
            class="mt-3.5 inline-flex h-10 items-center rounded-full border-[1.5px] border-[#020B51] px-4 text-[13px] font-semibold"
            @click="resetFilters"
          >
            Réinitialiser les filtres
          </button>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[860px] border-collapse text-[13px]">
            <thead>
              <tr class="text-left text-[12px] font-semibold text-[#5B6180]">
                <th class="border-b border-[#EEF0F6] px-5 py-3.5 font-semibold">N°</th>
                <th class="border-b border-[#EEF0F6] px-4 py-3.5 font-semibold">Prestation</th>
                <th class="border-b border-[#EEF0F6] px-4 py-3.5 font-semibold">Site</th>
                <th class="border-b border-[#EEF0F6] px-4 py-3.5 font-semibold">Date souhaitée</th>
                <th class="border-b border-[#EEF0F6] px-4 py-3.5 font-semibold">Créée le</th>
                <th class="border-b border-[#EEF0F6] px-4 py-3.5 font-semibold">Statut</th>
                <th class="border-b border-[#EEF0F6] px-4 py-3.5" />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="d in filtered"
                :key="d.id"
                class="group cursor-pointer transition hover:bg-[#F7F8FF]"
                role="link"
                tabindex="0"
                @click="goDetail(d.id)"
                @keydown.enter.prevent="goDetail(d.id)"
              >
                <td class="border-b border-[#F3F4F8] px-5 py-4 font-semibold tabular-nums text-[#5B6180]">
                  {{ demandeRef(d.id) }}
                </td>
                <td class="border-b border-[#F3F4F8] px-4 py-4">
                  <span class="inline-flex items-center gap-3">
                    <span
                      class="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[#F3F5FC]"
                      v-html="serviceIconHtml(d.serviceType || d.titre, 28)"
                    />
                    <b class="font-semibold text-[#020B51]">{{ d.serviceType || d.titre }}</b>
                  </span>
                </td>
                <td class="border-b border-[#F3F4F8] px-4 py-4 text-[#020B51]">
                  {{ d.siteNom || '—' }}
                </td>
                <td class="border-b border-[#F3F4F8] px-4 py-4 text-[#5B6180]">
                  {{ d.dateSouhaitee || 'Dès que possible' }}
                </td>
                <td class="border-b border-[#F3F4F8] px-4 py-4 text-[#5B6180]">
                  {{ formatCreated(d.createdAt) }}
                </td>
                <td class="border-b border-[#F3F4F8] px-4 py-4">
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
                    :style="statutTone(d.statut)"
                  >
                    <i class="h-1.5 w-1.5 rounded-full bg-current" />
                    {{ statutLabel(d.statut) }}
                  </span>
                </td>
                <td class="border-b border-[#F3F4F8] px-4 py-4 text-right text-[#2149C4]">
                  <span class="inline-flex">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

</template>

<script setup lang="ts">
definePageMeta({
  layout: 'espace-entreprise',
  pageTransition: false,
  layoutTransition: false,
})

const route = useRoute()
const { fetchEntreprisesApi } = useEntreprisesApi()
const token = computed(() => getEntrepriseAccessToken())
const slug = computed(() => String(route.params.slug || ''))

type Demande = {
  id: string
  titre: string
  description: string
  serviceType: string
  prestations?: string[]
  prestationsCount?: number
  dateSouhaitee?: string | null
  siteNom: string | null
  statut: string
  createdAt: string
}

type FiltreKey = 'all' | 'att' | 'cours' | 'done' | 'annul'

const items = useState<Demande[]>('entreprise-demandes-items', () => [])
const loading = ref(!items.value.length)
const listError = ref('')
const q = ref('')
const typeFilter = ref('')
const dateFilter = ref('')

const filters: Array<{ key: FiltreKey; label: string }> = [
  { key: 'all', label: 'Toutes' },
  { key: 'att', label: 'En attente' },
  { key: 'cours', label: 'En cours' },
  { key: 'done', label: 'Terminées' },
  { key: 'annul', label: 'Annulées' },
]

const validKeys = new Set<FiltreKey>(['all', 'att', 'cours', 'done', 'annul'])

const filtre = computed<FiltreKey>({
  get() {
    const st = String(route.query.st || 'all')
    return validKeys.has(st as FiltreKey) ? (st as FiltreKey) : 'all'
  },
  set(v) {
    const query = { ...route.query } as Record<string, string | string[] | undefined>
    if (!v || v === 'all') delete query.st
    else query.st = v
    void navigateTo({ path: route.path, query }, { replace: true })
  },
})

function setFiltre(key: FiltreKey) {
  filtre.value = key
}

const serviceTypes = computed(() => {
  const set = new Set<string>()
  for (const d of items.value) {
    const t = (d.serviceType || '').trim()
    if (t) set.add(t)
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'fr'))
})

function countFor(key: FiltreKey) {
  if (key === 'all') return items.value.length
  if (key === 'att') return items.value.filter((d) => d.statut === 'EN_ATTENTE').length
  if (key === 'cours') return items.value.filter((d) => d.statut === 'EN_COURS').length
  if (key === 'done') return items.value.filter((d) => d.statut === 'TERMINEE').length
  return items.value.filter((d) => d.statut === 'ANNULEE').length
}

function demandeRef(id: string) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return `DEM-${(h % 9000) + 1000}`
}

function formatCreated(iso?: string) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function matchesDate(iso: string) {
  if (!dateFilter.value) return true
  const days = Number(dateFilter.value)
  if (!days) return true
  const created = new Date(iso).getTime()
  return created >= Date.now() - days * 86400000
}

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  return items.value.filter((d) => {
    if (filtre.value === 'att' && d.statut !== 'EN_ATTENTE') return false
    if (filtre.value === 'cours' && d.statut !== 'EN_COURS') return false
    if (filtre.value === 'done' && d.statut !== 'TERMINEE') return false
    if (filtre.value === 'annul' && d.statut !== 'ANNULEE') return false
    if (typeFilter.value && d.serviceType !== typeFilter.value) return false
    if (!matchesDate(d.createdAt)) return false
    if (query) {
      const hay = [
        demandeRef(d.id),
        d.titre,
        d.serviceType,
        d.siteNom || '',
        d.description || '',
      ]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(query)) return false
    }
    return true
  })
})

function resetFilters() {
  q.value = ''
  typeFilter.value = ''
  dateFilter.value = ''
  setFiltre('all')
}

function goDetail(demandeId: string) {
  const found = items.value.find((d) => d.id === demandeId)
  if (found) {
    const preview = useState<Demande | null>('entreprise-demande-preview', () => null)
    preview.value = found
  }
  void navigateTo(`/espace-entreprise/${slug.value}/demandes/${demandeId}`)
}

async function load() {
  loading.value = !items.value.length
  listError.value = ''
  try {
    const demandes = await fetchEntreprisesApi<{ items: Demande[] }>('/entreprises/demandes', {
      token: token.value,
    })
    items.value = demandes.items
  } catch {
    if (!items.value.length) listError.value = 'Impossible de charger les demandes.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void load()
})

useSeoMeta({ title: 'Mes demandes — Espace entreprise' })
</script>
