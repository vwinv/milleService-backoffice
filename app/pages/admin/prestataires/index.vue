<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-[28px] font-bold leading-tight text-[#020B51] sm:text-[32px]">
          Prestataires
          <span class="rounded-[14px] bg-[#6B8CFF] px-[0.28em] text-white">inscrits</span>
        </h1>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-full bg-[#020B51] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#020B51]/90"
        @click="openCreateModal"
      >
        <span class="text-lg leading-none">+</span>
        Ajouter un prestataire
      </button>
    </div>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          class="admin-filter-pill"
          :class="activeTab === f.key ? 'admin-filter-pill-active' : 'admin-filter-pill-idle'"
          @click="activeTab = f.key"
        >
          {{ f.label }} · {{ f.count }}
        </button>

        <details ref="serviceFilterDetailsRef" class="relative">
          <summary
            class="admin-filter-pill admin-filter-pill-idle list-none cursor-pointer [&::-webkit-details-marker]:hidden"
          >
            <span class="inline-flex items-center gap-2">
              Métier(s)
              <span
                v-if="selectedServiceFilterIds.length"
                class="rounded-full bg-[#020B51] px-2 py-0.5 text-xs text-white"
              >
                {{ selectedServiceFilterIds.length }}
              </span>
            </span>
          </summary>
          <div
            class="absolute left-0 z-20 mt-2 w-[min(100vw-2rem,280px)] rounded-xl border border-[#E4E6F0] bg-white p-2 shadow-lg"
          >
            <p v-if="serviceFilterLoading" class="px-2 py-3 text-sm text-[#8B8EA3]">Chargement…</p>
            <p v-else-if="serviceFilterError" class="px-2 py-2 text-sm text-rose-600">{{ serviceFilterError }}</p>
            <div v-else class="max-h-56 overflow-y-auto">
              <label
                v-for="opt in serviceFilterOptions"
                :key="opt.id"
                class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#020B51] hover:bg-slate-50"
              >
                <input v-model="selectedServiceFilterIds" type="checkbox" class="rounded border-slate-300" :value="opt.id" />
                <span>{{ opt.libelle }}</span>
              </label>
              <p v-if="!serviceFilterOptions.length" class="px-2 py-3 text-sm text-[#8B8EA3]">Aucun service.</p>
            </div>
            <div class="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-2">
              <button
                v-if="selectedServiceFilterIds.length"
                type="button"
                class="w-full rounded-lg py-2 text-center text-xs font-medium text-[#020B51] hover:bg-slate-50"
                @click="clearServiceFilter"
              >
                Réinitialiser le filtre
              </button>
              <button
                type="button"
                class="w-full rounded-lg border border-[#E4E6F0] bg-white py-2 text-center text-xs font-medium text-[#5B6180] shadow-sm hover:bg-slate-50"
                @click="closeServiceFilterDropdown"
              >
                Fermer
              </button>
            </div>
          </div>
        </details>
      </div>

      <label class="relative block w-full max-w-md">
        <input
          v-model="localSearch"
          type="search"
          placeholder="Rechercher un prestataire..."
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
              <th>Prestataire</th>
              <th>Téléphone</th>
              <th>Métier</th>
              <th>Points</th>
              <th>Vérification</th>
              <th>Statut</th>
              <th class="admin-table-action">Voir</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading" class="admin-table-empty">
              <td colspan="7" class="px-5 py-10 text-center text-[#8B8EA3]">Chargement…</td>
            </tr>
            <tr v-else-if="!pageItems.length" class="admin-table-empty">
              <td colspan="7" class="px-5 py-10 text-center text-[#8B8EA3]">
                Aucun prestataire pour ce filtre ou cette recherche.
              </td>
            </tr>
            <tr v-for="(p, index) in pageItems" :key="p.id">
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-bold text-[#020B51]"
                    :style="{ background: avatarColor(index) }"
                  >
                    <img
                      v-if="p.avatarUrl && !avatarLoadFailed.has(p.id)"
                      :src="p.avatarUrl"
                      alt=""
                      class="h-full w-full object-cover"
                      @error="markAvatarFailed(p.id)"
                    >
                    <span v-else>{{ initials(p.nom) }}</span>
                  </div>
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-[#020B51]">{{ p.nom }}</p>
                    <p class="truncate text-[12px] text-[#8B8EA3]">{{ p.email || '—' }}</p>
                    <p class="text-[11px] text-amber-500">
                      {{ renderStars(p.noteMoyenne) }}
                      <span class="text-[#8B8EA3]">({{ p.nbAvis }})</span>
                    </p>
                  </div>
                </div>
              </td>
              <td class="text-[#5B6180]">{{ p.telephone || '—' }}</td>
              <td>
                <p class="font-semibold text-[#020B51]">{{ p.metier }}</p>
                <p class="text-xs text-[#8B8EA3]">Docs {{ p.documentsValides }}/{{ p.documentsTotal }}</p>
              </td>
              <td class="font-semibold text-[#020B51]">{{ formatInt(p.points ?? 0) }}</td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="verificationClass(p.statutVerification)"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="verificationDot(p.statutVerification)"
                    aria-hidden="true"
                  />
                  {{ verificationLabel(p.statutVerification) }}
                </span>
              </td>
              <td>
                <span
                  class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                  :class="p.actif ? 'bg-[#E7F7EE] text-[#127A45]' : 'bg-[#EEF0F4] text-[#5B6180]'"
                >
                  <i
                    class="h-2 w-2 rounded-full"
                    :class="p.actif ? 'bg-[#22A35A]' : 'bg-[#8B8EA3]'"
                    aria-hidden="true"
                  />
                  {{ p.statut }}
                </span>
              </td>
              <td class="admin-table-action">
                <AdminViewButton :to="`/admin/prestataires/${p.id}`" title="Voir le prestataire" />
              </td>
            </tr>
          </tbody>
        </table>
        <AdminListPagination
          :page="page"
          :total-pages="totalPages"
          :total="listTotal"
          :page-size="pageSize"
          @update:page="goToPage"
        />
      </div>
    </section>

    <Teleport to="body">
      <div
        v-if="createModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-[#140C44]/50 p-4 backdrop-blur-md"
        @click.self="closeCreateModal"
      >
        <div class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-white p-6 shadow-xl">
          <h3 class="text-lg font-bold text-[#020B51]">Nouveau prestataire</h3>
          <p class="mt-1 text-sm text-[#8B8EA3]">
            Le compte sera créé en statut « Inactif » et devra être vérifié.
          </p>

          <div class="mt-4 grid gap-3">
            <input
              v-model="createForm.name"
              type="text"
              class="h-11 rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              placeholder="Nom ou raison sociale *"
            >
            <input
              v-model="createForm.telephone"
              type="tel"
              class="h-11 rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              placeholder="Téléphone *"
            >
            <input
              v-model="createForm.adresse"
              type="text"
              class="h-11 rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              placeholder="Adresse *"
            >
            <input
              v-model="createForm.email"
              type="email"
              class="h-11 rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              placeholder="Email (optionnel)"
            >
            <input
              v-model="createForm.password"
              type="text"
              class="h-11 rounded-[14px] border border-[#E2E5EF] px-4 text-sm outline-none focus:border-[#020B51]"
              placeholder="Mot de passe initial * (min 8 caractères)"
            >
            <textarea
              v-model="createForm.bio"
              rows="2"
              class="rounded-[14px] border border-[#E2E5EF] px-4 py-3 text-sm outline-none focus:border-[#020B51]"
              placeholder="Bio (optionnel)"
            />

            <div>
              <p class="mb-2 text-xs font-semibold text-[#5B6180]">Métier(s)</p>
              <div class="grid max-h-40 grid-cols-2 gap-1 overflow-y-auto rounded-[14px] border border-[#E2E5EF] p-2">
                <label
                  v-for="opt in serviceFilterOptions"
                  :key="opt.id"
                  class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[#020B51] hover:bg-[#F7F8FC]"
                >
                  <input
                    v-model="createForm.serviceIds"
                    type="checkbox"
                    :value="opt.id"
                    class="rounded border-[#E2E5EF]"
                  >
                  <span>{{ opt.libelle }}</span>
                </label>
              </div>
            </div>
          </div>

          <p v-if="createError" class="mt-3 text-sm text-rose-600">{{ createError }}</p>

          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              class="rounded-full px-4 py-2 text-sm font-semibold text-[#5B6180]"
              :disabled="creating"
              @click="closeCreateModal"
            >
              Annuler
            </button>
            <AdminActionButton
              :loading="creating"
              :disabled="!canSubmitCreate"
              @click="submitCreate"
            >
              {{ creating ? 'Création…' : 'Créer le prestataire' }}
            </AdminActionButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const { fetchAdminApi } = useAdminFetch()

type PrestataireItem = {
  id: string
  nom: string
  email: string
  telephone: string
  avatarUrl?: string | null
  metier: string
  serviceIds: string[]
  statut: 'Actif' | 'Inactif'
  actif: boolean
  statutVerification: string
  points?: number
  codeParrainage?: string
  noteMoyenne: number
  nbAvis: number
  documentsTotal: number
  documentsValides: number
}

const stats = reactive({
  total: 0,
  actifs: 0,
  inactifs: 0,
})
const prestataires = ref<PrestataireItem[]>([])
const loading = ref(true)
const activeTab = ref<'tous' | 'actifs' | 'inactifs'>('tous')
const avatarLoadFailed = reactive(new Set<string>())
const avatarPalette = ['#E8EEFF', '#FFE8F0', '#E8FFF4', '#FFF4E0', '#F0E8FF', '#E0F7FF']

function avatarColor(index: number) {
  return avatarPalette[index % avatarPalette.length]
}

function initials(nom: string) {
  const parts = nom.trim().split(/\s+/).filter(Boolean)
  const a = (parts[0]?.[0] ?? '?').toUpperCase()
  const b = (parts[1]?.[0] ?? '').toUpperCase()
  return (a + b).slice(0, 2)
}

function markAvatarFailed(id: string) {
  avatarLoadFailed.add(id)
}

function verificationLabel(value: string) {
  const map: Record<string, string> = {
    VERIFIE: 'Vérifié',
    EN_ATTENTE: 'En attente',
    REJETE: 'Rejeté',
    NON_VERIFIE: 'Non vérifié',
  }
  return map[value] || value || '—'
}

function verificationClass(value: string) {
  if (value === 'VERIFIE') return 'bg-[#E7F7EE] text-[#127A45]'
  if (value === 'REJETE') return 'bg-[#FFF1F1] text-rose-600'
  return 'bg-[#EEF0F4] text-[#5B6180]'
}

function verificationDot(value: string) {
  if (value === 'VERIFIE') return 'bg-[#22A35A]'
  if (value === 'REJETE') return 'bg-rose-500'
  return 'bg-[#8B8EA3]'
}

type ServiceFilterOption = {
  id: string
  libelle: string
}

const serviceFilterOptions = ref<ServiceFilterOption[]>([])
const serviceFilterLoading = ref(false)
const serviceFilterError = ref('')
const selectedServiceFilterIds = ref<string[]>([])
const serviceFilterDetailsRef = ref<HTMLDetailsElement | null>(null)

const loadError = ref('')

const createModalOpen = ref(false)
const creating = ref(false)
const createError = ref('')
const createForm = reactive({
  name: '',
  telephone: '',
  adresse: '',
  email: '',
  password: '',
  bio: '',
  serviceIds: [] as string[],
})

const canSubmitCreate = computed(() => {
  return (
    createForm.name.trim().length > 0 &&
    createForm.telephone.trim().length > 0 &&
    createForm.adresse.trim().length >= 3 &&
    createForm.password.trim().length >= 8
  )
})

function openCreateModal() {
  createError.value = ''
  createForm.name = ''
  createForm.telephone = ''
  createForm.adresse = ''
  createForm.email = ''
  createForm.password = ''
  createForm.bio = ''
  createForm.serviceIds = []
  createModalOpen.value = true
}

function closeCreateModal() {
  if (creating.value) return
  createModalOpen.value = false
}

async function submitCreate() {
  if (!canSubmitCreate.value || creating.value) return
  creating.value = true
  createError.value = ''
  try {
    await fetchAdminApi(
      '/admin/prestataires',
      {
        body: {
          role: 'PRESTATAIRE',
          name: createForm.name.trim(),
          telephone: createForm.telephone.trim(),
          adresse: createForm.adresse.trim(),
          password: createForm.password,
          email: createForm.email.trim() || undefined,
          bio: createForm.bio.trim() || undefined,
          serviceIds: createForm.serviceIds.length
            ? createForm.serviceIds
            : undefined,
        },
      },
      'POST',
    )
    createModalOpen.value = false
    await loadPrestataires()
  } catch (e) {
    const status =
      typeof e === 'object' && e && 'statusCode' in e
        ? Number((e as { statusCode?: number }).statusCode)
        : 0
    if (status === 404) {
      createError.value =
        'Route API absente sur le serveur (POST /admin/prestataires). Redémarrez le backend en local (npm run build && npm run start) ou redéployez l’API sur Render.'
    } else {
      createError.value =
        extractApiMessage(e) || 'Création impossible. Vérifiez les informations saisies.'
    }
  } finally {
    creating.value = false
  }
}

async function loadPrestataires() {
  loading.value = true
  try {
    loadError.value = ''
    const response = await fetchAdminApi<{
      data?: { stats?: { total: number; actifs: number; inactifs: number }; items?: PrestataireItem[] }
      stats?: { total: number; actifs: number; inactifs: number }
      items?: PrestataireItem[]
    }>('/admin/prestataires', { query: { limit: 500 } })

    const payload = response?.data ?? response
    stats.total = payload?.stats?.total ?? 0
    stats.actifs = payload?.stats?.actifs ?? 0
    stats.inactifs = payload?.stats?.inactifs ?? 0
    prestataires.value = (payload?.items ?? []).map((row) => ({
      ...row,
      serviceIds: Array.isArray(row.serviceIds) ? row.serviceIds : [],
    }))
  } catch (error) {
    console.error('Erreur chargement prestataires admin:', error)
    const message =
      typeof error === 'object' && error && 'statusMessage' in error
        ? String((error as { statusMessage?: string }).statusMessage || '')
        : ''
    loadError.value = message
      ? `Chargement impossible (${message}).`
      : 'Chargement impossible. Vérifie que le backend admin est démarré.'
    stats.total = 0
    stats.actifs = 0
    stats.inactifs = 0
    prestataires.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPrestataires()
  loadServiceFilterOptions()
})

const localSearch = ref('')

const filters = computed(() => [
  { key: 'tous' as const, label: 'Tous', count: stats.total },
  { key: 'actifs' as const, label: 'Actifs', count: stats.actifs },
  { key: 'inactifs' as const, label: 'Inactifs', count: stats.inactifs },
])

const filteredPrestataires = computed(() => {
  let list = prestataires.value
  if (activeTab.value === 'actifs') list = list.filter((p) => p.actif)
  else if (activeTab.value === 'inactifs') list = list.filter((p) => !p.actif)
  const ids = selectedServiceFilterIds.value
  if (ids.length > 0) {
    const set = new Set(ids)
    list = list.filter((p) => (p.serviceIds ?? []).some((sid) => set.has(sid)))
  }
  const q = localSearch.value.trim().toLowerCase()
  if (q) {
    list = list.filter((p) =>
      [p.nom, p.email, p.telephone, p.metier]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    )
  }
  return list
})

const {
  page,
  pageSize,
  pageItems,
  total: listTotal,
  totalPages,
  goToPage,
} = useAdminListQuery(filteredPrestataires)

watch([activeTab, selectedServiceFilterIds, localSearch], () => {
  page.value = 1
})

async function loadServiceFilterOptions() {
  serviceFilterLoading.value = true
  serviceFilterError.value = ''
  try {
    const response = await fetchAdminApi<{
      data?: { items?: Array<{ id: string; libelle: string }> }
      items?: Array<{ id: string; libelle: string }>
    }>('/admin/services')
    const payload =
      (response as { data?: { items?: Array<{ id: string; libelle: string }> } })?.data ?? response
    const items = payload?.items ?? []
    serviceFilterOptions.value = items.map((s) => ({ id: s.id, libelle: s.libelle })).sort((a, b) =>
      a.libelle.localeCompare(b.libelle, 'fr'),
    )
  } catch (e) {
    console.error('Erreur chargement liste métiers (filtre):', e)
    serviceFilterOptions.value = []
    serviceFilterError.value = 'Impossible de charger les métiers.'
  } finally {
    serviceFilterLoading.value = false
  }
}

function clearServiceFilter() {
  selectedServiceFilterIds.value = []
  if (serviceFilterDetailsRef.value) {
    serviceFilterDetailsRef.value.open = false
  }
}

function closeServiceFilterDropdown() {
  if (serviceFilterDetailsRef.value) {
    serviceFilterDetailsRef.value.open = false
  }
}

function formatInt(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value ?? 0)
}

function renderStars(note: number) {
  const rounded = Math.max(0, Math.min(5, Math.round(note || 0)))
  return `${'★'.repeat(rounded)}${'☆'.repeat(5 - rounded)}`
}

function extractApiMessage(e: unknown): string {
  if (typeof e === 'object' && e && 'data' in e) {
    const data = (e as { data?: { message?: string | string[] } }).data
    const m = data?.message
    if (Array.isArray(m)) return m.filter(Boolean).join(' ')
    if (typeof m === 'string') return m
  }
  return ''
}

useHead({
  title: 'Prestataires',
})
</script>
